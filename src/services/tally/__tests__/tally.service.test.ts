import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { getTallyItemName, sendOrderToTally, sendOrderToTallyDetailed } from '../tally.service';
import type { Order } from '@/services/orders/order.types';

const patchOrderMock = vi.fn(async () => {});
vi.mock('@/services/orders/order.repository', () => ({
  patchOrder: (...args: unknown[]) => (patchOrderMock as any)(...args),
}));

describe('tally.service', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    vi.clearAllMocks();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  describe('getTallyItemName', () => {
    it('maps known SKUs to Tally master item names', () => {
      expect(getTallyItemName('EVM-P0301-W', 'Fallback')).toBe(
        'Power Bank 10000Mah (EVM P0301) - EnMag Ace White',
      );
      expect(getTallyItemName('EVM-WHF-01-BU', 'Fallback')).toBe(
        'EnSonic EVM-WHF-01 BLUE Wireless Bluetooth headphone with mic',
      );
      expect(getTallyItemName('EVM-HF01-B', 'Fallback')).toBe(
        'Type-C Earphone EVM-HF-01 Black',
      );
      expect(getTallyItemName('EVMP0301', 'Fallback')).toBe(
        'Power Bank 10000Mah (EVM P0301) - EnMag Ace White',
      );
    });

    it('matches case-insensitively and trims whitespace', () => {
      expect(getTallyItemName(' evm-p0301-w ', 'Fallback')).toBe(
        'Power Bank 10000Mah (EVM P0301) - EnMag Ace White',
      );
    });

    it('falls back to product title snapshot when SKU is unmapped or undefined', () => {
      expect(getTallyItemName('UNKNOWN-SKU', 'My Product Title')).toBe('My Product Title');
      expect(getTallyItemName(undefined, 'Fallback Title')).toBe('Fallback Title');
    });
  });

  describe('sendOrderToTally payload formatting and routing', () => {
    const baseOrder: Order = {
      id: 'ord_123',
      orderNumber: 'EVM-2026-0001',
      ownerType: 'guest',
      userId: null,
      accessTokenHash: null,
      customerEmail: 'customer@example.com',
      couponCode: null,
      orderStatus: 'SHIPPED',
      shipmentStatus: 'CREATED',
      payment: {
        status: 'CAPTURED',
        provider: 'razorpay',
        providerOrderId: 'order_123',
        providerPaymentId: 'pay_123',
      },
      items: [
        {
          productId: 'prod_1',
          sku: 'EVM-P0301-W',
          productTitleSnapshot: 'Power Bank',
          unitPrice: 100000,
          quantity: 1,
          lineSubtotal: 100000,
        },
      ],
      subtotal: 100000,
      discount: 0,
      tax: {
        status: 'CONFIGURED',
        amount: 18000,
        breakdown: {
          cgst: 9000,
          sgst: 9000,
          igst: 0,
          rate: 0.18,
          intraState: true,
        },
      },
      shipping: { status: 'CONFIGURED', amount: 0 },
      total: 118000,
      currency: 'INR',
      customerName: 'Rahul Sharma',
      customerPhone: '9876543210',
      shippingAddress: {
        fullName: 'Rahul Sharma',
        phone: '9876543210',
        addressLine1: 'Flat 101, Galaxy Apt',
        addressLine2: 'Andheri West',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400053',
        country: 'India',
      },
      billingAddress: {
        fullName: 'Rahul Sharma',
        phone: '9876543210',
        addressLine1: 'Flat 101, Galaxy Apt',
        addressLine2: 'Andheri West',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400053',
        country: 'India',
      },
      createdAt: '2026-09-11T10:00:00.000Z',
      updatedAt: '2026-09-11T10:00:00.000Z',
    };

    it('builds local sale payload for Maharashtra with CGST and SGST', async () => {
      let capturedPayload: any = null;
      let capturedHeaders: any = null;

      global.fetch = vi.fn(async (_url: any, options: any) => {
        capturedHeaders = options.headers;
        capturedPayload = JSON.parse(options.body);
        return new Response(JSON.stringify({ success: true }), { status: 200 });
      }) as any;

      process.env.TALLY_API_KEY = 'secret-test-key';

      const success = await sendOrderToTally(baseOrder);
      expect(success).toBe(true);

      expect(capturedHeaders['x-api-key']).toBe('secret-test-key');
      expect(capturedHeaders['api-key']).toBe('secret-test-key');
      expect(capturedHeaders['Authorization']).toBe('Bearer secret-test-key');

      const sale = capturedPayload.Sale[0];
      expect(sale.VoucherType).toBe('Sales');
      expect(sale.SalesLedger).toBe('Local Sales');
      expect(sale.PartyLedgerName).toBe('D2C Local Sales');
      expect(sale.BuyerName).toBe('Rahul Sharma');
      expect(sale.BuyerAddressType).toBe('');
      expect(sale.ConsigneeName).toBe('Rahul Sharma');
      expect(sale.ConsigneeContactLine).toBe('Contact: Rahul Sharma, Mob: 9876543210');
      expect(sale.BuyerGSTRegistrationType).toBe('Unregistered/Consumer');
      expect(sale.TaxUnitName).toBe('Maharashtra Registration');
      expect(sale.DispatchFromAddressType).toBe('BHIWANDI NEW');
      expect(sale.DispatchFromAddress_1).toBe('A8 GALA NO 5 TO 8, PARAMOUNT LOGITRADE CENTRE,');
      expect(sale.DispatchFromAddress_2).toBe('PISE ROAD, NEAR SAWAD NAKA, LONAD VILLAGE');
      expect(sale.DispatchFromAddress_3).toBe('BHIWANDI, THANE, MAHARASHTRA, 421302');
      expect(sale.DispatchFromPinCode).toBe('421302');
      expect(sale.Narration).toContain('PAID');
      expect(sale.Narration).toContain('Rahul Sharma');
      expect(sale.Narration).toContain('9876543210');
      expect(sale.Narration).toContain('EVM-2026-0001');
      expect(sale.TotalAmount).toBe(1180);
      expect(sale.ItemDetails[0]).toEqual({
        ItemName: 'Power Bank 10000Mah (EVM P0301) - EnMag Ace White',
        GodownName: 'VASAI BRANCH',
        Unit: 'PCS',
        Quantity: 1,
        Rate: 1000,
        Discount: 0,
        Amount: 1000,
        TaxPercent: 18,
      });

      const ledgerNames = sale.LedgerDetails.map((l: any) => l.LedgerName);
      expect(ledgerNames).toContain('D2C Local Sales');
      expect(ledgerNames).toContain('CGST OUTPUT');
      expect(ledgerNames).toContain('SGST OUTPUT');
      expect(ledgerNames).not.toContain('IGST OUTPUT');

      expect(patchOrderMock).toHaveBeenCalledWith('ord_123', expect.objectContaining({
        tallyStatus: 'SENT',
      }));
    });

    it('builds interstate sale payload for other states with IGST', async () => {
      let capturedPayload: any = null;

      global.fetch = vi.fn(async (_url: any, options: any) => {
        capturedPayload = JSON.parse(options.body);
        return new Response(JSON.stringify({ success: true }), { status: 200 });
      }) as any;

      const interstateOrder: Order = {
        ...baseOrder,
        shippingAddress: {
          ...baseOrder.shippingAddress!,
          state: 'Rajasthan',
          city: 'Jaipur',
          postalCode: '302016',
        },
        billingAddress: {
          ...baseOrder.billingAddress!,
          state: 'Rajasthan',
          city: 'Jaipur',
          postalCode: '302016',
        },
        tax: {
          status: 'CONFIGURED',
          amount: 18000,
          breakdown: {
            cgst: 0,
            sgst: 0,
            igst: 18000,
            rate: 0.18,
            intraState: false,
          },
        },
      };

      const success = await sendOrderToTally(interstateOrder);
      expect(success).toBe(true);

      const sale = capturedPayload.Sale[0];
      expect(sale.SalesLedger).toBe('Sales (interstate)');
      expect(sale.PartyLedgerName).toBe('D2C Interstate Sales');

      const ledgerNames = sale.LedgerDetails.map((l: any) => l.LedgerName);
      expect(ledgerNames).toContain('D2C Interstate Sales');
      expect(ledgerNames).toContain('IGST OUTPUT');
      expect(ledgerNames).not.toContain('CGST OUTPUT');
      expect(ledgerNames).not.toContain('SGST OUTPUT');
    });

    it('handles failure from Tally endpoint and marks tallyStatus as FAILED', async () => {
      global.fetch = vi.fn(async () => {
        return new Response(JSON.stringify({ success: false, message: 'Invalid API key' }), {
          status: 401,
        });
      }) as any;

      const res = await sendOrderToTallyDetailed(baseOrder);
      expect(res.success).toBe(false);
      expect(res.error).toBe('Invalid API key');
      expect(res.status).toBe(401);
      expect(patchOrderMock).toHaveBeenCalledWith('ord_123', {
        tallyStatus: 'FAILED',
      });
    });

    it('detects Tally-level errors inside 200 payload and surfaces detail error', async () => {
      global.fetch = vi.fn(async () => {
        return new Response(
          JSON.stringify({
            success: false,
            message: 'Tally import failed',
            data: { errors: 1, error: 'Duplicate Voucher Number SOEVM299V60J2-V' },
          }),
          { status: 200 },
        );
      }) as any;

      const res = await sendOrderToTallyDetailed(baseOrder);
      expect(res.success).toBe(false);
      expect(res.error).toBe('Duplicate Voucher Number SOEVM299V60J2-V');
    });

    it('refuses to send unpaid PAYMENT_PENDING orders to Tally', async () => {
      const fetchSpy = vi.fn();
      global.fetch = fetchSpy as any;

      const unpaidOrder: Order = {
        ...baseOrder,
        orderStatus: 'PAYMENT_PENDING',
        payment: { status: 'PENDING', provider: 'smartgateway', providerOrderId: 'ord_1', providerPaymentId: null },
      };

      const res = await sendOrderToTallyDetailed(unpaidOrder);
      expect(res.success).toBe(false);
      expect(res.error).toContain('not paid');
      expect(fetchSpy).not.toHaveBeenCalled();
    });

    it('generates a new voucher version and captures new MasterID on manual resend', async () => {
      const sentPayloads: any[] = [];
      let attempt = 0;
      global.fetch = vi.fn(async (_url: any, options: any) => {
        attempt += 1;
        sentPayloads.push(JSON.parse(options.body));
        if (attempt === 1) {
          return new Response(
            JSON.stringify({
              success: false,
              message: "Voucher number 'SOEVM20260001-V2' already exists in Tally (Sales (Vasai)), MasterID 880217; not sent.",
            }),
            { status: 400 },
          );
        }
        return new Response(
          JSON.stringify({
            success: true,
            data: { created: 1, lastMasterId: '880218', voucherNumber: 'SOEVM20260001-V3' },
          }),
          { status: 200 },
        );
      }) as any;

      const previouslySyncedOrder: Order = {
        ...baseOrder,
        tallyStatus: 'SENT',
        tallySyncedAt: '2026-12-10T12:38:57.142Z',
      };

      const res = await sendOrderToTallyDetailed(previouslySyncedOrder, {
        allowNewVoucherOnResend: true,
      });

      expect(res.success).toBe(true);
      expect(res.voucherNumber).toBe('SOEVM20260001-V3');
      expect(res.masterId).toBe('880218');
      expect(sentPayloads[0].Sale[0].VoucherNumber).toBe('SOEVM20260001-V2');
      expect(sentPayloads[0].Sale[0].RefNo).toBe('SOEVM20260001');
      expect(sentPayloads[1].Sale[0].VoucherNumber).toBe('SOEVM20260001-V3');
      expect(sentPayloads[1].Sale[0].RefNo).toBe('SOEVM20260001');
      expect(patchOrderMock).toHaveBeenCalledWith(
        'ord_123',
        expect.objectContaining({
          tallyStatus: 'SENT',
          tallyVoucherNumber: 'SOEVM20260001-V3',
          tallyMasterId: '880218',
        }),
      );
    });

    it('falls back to non-zero lastVoucherId when lastMasterId is "0"', async () => {
      global.fetch = vi.fn(async () => {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              created: 1,
              altered: 0,
              errors: 0,
              lastMasterId: '0',
              lastVoucherId: '880225',
              voucherNumber: 'SOEVM20260001-V2',
            },
          }),
          { status: 200 },
        );
      }) as any;

      const res = await sendOrderToTallyDetailed(
        { ...baseOrder, tallySyncedAt: '2026-12-10T12:38:57.142Z' },
        { allowNewVoucherOnResend: true },
      );

      expect(res.success).toBe(true);
      expect(res.masterId).toBe('880225');
      expect(patchOrderMock).toHaveBeenCalledWith(
        'ord_123',
        expect.objectContaining({
          tallyStatus: 'SENT',
          tallyVoucherNumber: 'SOEVM20260001-V2',
          tallyMasterId: '880225',
        }),
      );
    });

    it('fails instead of returning MasterID 0 when Tally creates 0 and ignores the voucher', async () => {
      global.fetch = vi.fn(async () => {
        return new Response(
          JSON.stringify({
            success: true,
            data: {
              created: 0,
              altered: 0,
              ignored: 1,
              errors: 0,
              exceptions: 0,
              lastMasterId: '0',
              lastVoucherId: '0',
            },
          }),
          { status: 200 },
        );
      }) as any;

      const res = await sendOrderToTallyDetailed(baseOrder);
      expect(res.success).toBe(false);
      expect(res.error).toContain('did not create voucher');
    });

    it('formats a clear timeout error when fetch aborts', async () => {
      global.fetch = vi.fn(async () => {
        const err = new Error('This operation was aborted');
        err.name = 'AbortError';
        throw err;
      }) as any;

      const res = await sendOrderToTallyDetailed(baseOrder, { allowNewVoucherOnResend: true });
      expect(res.success).toBe(false);
      expect(res.error).toContain('timed out after 45s');
      expect(res.error).toContain('SOEVM20260001-V');
    });
  });
});
