const { query, validationResult } = require('express-validator');

const jwstFeedValidator = [
  query('source')
    .optional()
    .isIn(['jpg', 'suffix', 'program'])
    .withMessage('Source must be one of: jpg, suffix, program'),
  
  query('suffix')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Suffix must be a string with max 50 characters'),
  
  query('program')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 20 })
    .withMessage('Program must be a string with max 20 characters'),
  
  query('instrument')
    .optional()
    .isIn(['', 'NIRCam', 'MIRI', 'NIRISS', 'NIRSpec', 'FGS'])
    .withMessage('Invalid instrument'),
  
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  
  query('perPage')
    .optional()
    .isInt({ min: 1, max: 60 })
    .withMessage('PerPage must be between 1 and 60'),
  
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }
    next();
  }
];

const osdrListValidator = [
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        error: 'Validation failed', 
        details: errors.array() 
      });
    }
    next();
  }
];

module.exports = {
  jwstFeedValidator,
  osdrListValidator
};
