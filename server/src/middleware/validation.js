const Joi = require('joi');
const dayjs = require('dayjs');

const schema = Joi.object({
  page: Joi.number().integer().min(1).optional(),
  pageSize: Joi.number().integer().min(1).max(50).optional(),
  search: Joi.string().max(100).optional().allow('', null),
  sort: Joi.string().valid('recent', 'name').optional(),
  firstName: Joi.string().min(2).max(50).required(),
  lastName: Joi.string().max(50).allow('', null),
  dob: Joi.date().required().custom((value, helpers) => {
    if (dayjs().diff(dayjs(value), 'year') < 15) {
      return helpers.error('any.invalid');
    }
    return value;
  }),
  gender: Joi.string().valid('Male', 'Female', 'Other').required(),
  email: Joi.string().email().required(),
  mobile: Joi.string().pattern(/^\d{10}$/).required(),
  alternateMobile: Joi.string().pattern(/^\d{10}$/).allow('', null),
  addressLine1: Joi.string().required(),
  addressLine2: Joi.string().allow('', null),
  city: Joi.string().required(),
  state: Joi.string().required(),
  country: Joi.string().required(),
  pin: Joi.string().pattern(/^\d{4,10}$/).required(),
  course: Joi.string().required(),
  batch: Joi.string().required(),
  enrollmentDate: Joi.date().required(),
  rollNumber: Joi.string().allow('', null),
  guardianName: Joi.string().required(),
  emergencyContactName: Joi.string().required(),
  emergencyContactNumber: Joi.string().pattern(/^\d{10}$/).required(),
  guardianEmail: Joi.string().email().allow('', null),
  bloodGroup: Joi.string()
    .valid('A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-')
    .allow('', null),
  skills: Joi.alternatives().try(
    Joi.array().items(Joi.string()),
    Joi.string().allow('', null)
  ),
  languages: Joi.alternatives().try(
    Joi.array().items(Joi.string()),
    Joi.string().allow('', null)
  ),
  previousEducation: Joi.string().allow('', null),
  percentage: Joi.number().min(0).max(100).allow('', null),
  hobbies: Joi.string().allow('', null),
  socialLinks: Joi.object({
    linkedIn: Joi.string().uri().allow('', null),
    github: Joi.string().uri().allow('', null),
    portfolio: Joi.string().uri().allow('', null)
  }).allow(null),
  fullName: Joi.string().allow('', null)
});

const toArray = value => {
  if (Array.isArray(value)) {
    return value
      .map(item => (typeof item === 'string' ? item.trim() : item))
      .filter(Boolean);
  }
  if (typeof value === 'string') {
    if (!value.trim()) {
      return [];
    }
    return value
      .split(',')
      .map(item => item.trim())
      .filter(Boolean);
  }
  return [];
};

const normalizeArrays = body => {
  const fields = ['skills', 'languages'];
  fields.forEach(field => {
    body[field] = toArray(body[field]);
  });
  return body;
};

const normalizeSocialLinks = body => {
  const candidates = {
    linkedIn:
      body['socialLinks[linkedIn]'] ??
      body['socialLinks.linkedIn'] ??
      (body.socialLinks && body.socialLinks.linkedIn),
    github:
      body['socialLinks[github]'] ??
      body['socialLinks.github'] ??
      (body.socialLinks && body.socialLinks.github),
    portfolio:
      body['socialLinks[portfolio]'] ??
      body['socialLinks.portfolio'] ??
      (body.socialLinks && body.socialLinks.portfolio)
  };

  ['socialLinks[linkedIn]', 'socialLinks[github]', 'socialLinks[portfolio]', 'socialLinks.linkedIn', 'socialLinks.github', 'socialLinks.portfolio'].forEach(key => {
    if (key in body) {
      delete body[key];
    }
    if (body.socialLinks && key in body.socialLinks) {
      delete body.socialLinks[key];
    }
  });

  const cleaned = {};
  Object.entries(candidates).forEach(([key, value]) => {
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (trimmed) {
        cleaned[key] = trimmed;
      }
    }
  });

  if (body.socialLinks && typeof body.socialLinks === 'object') {
    Object.entries(body.socialLinks).forEach(([key, value]) => {
      if (!cleaned[key] && typeof value === 'string') {
        const trimmed = value.trim();
        if (trimmed) {
          cleaned[key] = trimmed;
        }
      }
    });
  }

  if (Object.keys(cleaned).length > 0) {
    body.socialLinks = cleaned;
  } else {
    delete body.socialLinks;
  }

  return body;
};

const trimStrings = body => {
  Object.keys(body).forEach(key => {
    const value = body[key];
    if (typeof value === 'string') {
      body[key] = value.trim();
    }
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      trimStrings(value);
    }
  });
  return body;
};

const validateStudent = (req, res, next) => {
  req.body = trimStrings(normalizeSocialLinks(normalizeArrays(req.body)));
  const { error } = schema.validate(req.body, { abortEarly: false, allowUnknown: true });
  if (error) {
    return res
      .status(400)
      .json({ message: 'Validation failed', details: error.details.map(detail => detail.message) });
  }
  return next();
};

module.exports = validateStudent;
