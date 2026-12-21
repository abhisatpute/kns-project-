const { z } = require('zod');

// Wrap a Zod schema to use as Express middleware
const validate = (schema) => (req, res, next) => {
  try {
    const result = schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    req.body = result.body || req.body;
    next();
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: err.errors.map(e => ({ field: e.path.join('.'), message: e.message })),
      });
    }
    next(err);
  }
};

// ─── Schemas ──────────────────────────────────────────────────────────────────
const schemas = {
  register: z.object({
    body: z.object({
      name: z.string().min(2).max(100),
      email: z.string().email(),
      password: z.string().min(6),
      role: z.enum(['admin', 'retailer', 'customer']).optional(),
      phone: z.string().optional(),
    }),
  }),

  login: z.object({
    body: z.object({
      email: z.string().email(),
      password: z.string().min(1),
    }),
  }),

  createProduct: z.object({
    body: z.object({
      name: z.string().min(2).max(200),
      description: z.string().optional(),
      sku: z.string().min(3).max(50),
      category: z.string().length(24), // MongoDB ObjectId
      prices: z.object({
        retail: z.number().positive(),
        wholesale: z.number().positive(),
        special: z.number().positive().optional(),
        combo: z.number().positive().optional(),
      }),
      stock: z.number().int().min(0).optional(),
    }),
  }),

  createOrder: z.object({
    body: z.object({
      items: z.array(z.object({
        product: z.string().length(24).optional(),
        combo: z.string().length(24).optional(),
        quantity: z.number().int().positive(),
      })).min(1),
      shippingAddress: z.object({
        name: z.string(),
        phone: z.string(),
        line1: z.string(),
        city: z.string(),
        state: z.string(),
        pincode: z.string(),
      }),
      paymentMethod: z.enum(['cod', 'online', 'credit', 'upi']).optional(),
      couponCode: z.string().optional(),
    }),
  }),
};

module.exports = { validate, schemas };
