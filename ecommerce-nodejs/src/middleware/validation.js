const { body, validationResult } = require('express-validator');

// Middleware để xử lý validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg,
        value: error.value
      }))
    });
  }
  next();
};

// Validation rules cho đăng ký
const validateRegister = [
  // Validate tên
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Tên phải có từ 2-50 ký tự')
    .matches(/^[a-zA-ZÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚĂĐĨŨƠàáâãèéêìíòóôõùúăđĩũơƯĂÂÊÔƠưăâêôơ\s]+$/)
    .withMessage('Tên chỉ được chứa chữ cái và khoảng trắng'),

  // Validate email
  body('email')
    .trim()
    .isEmail()
    .withMessage('Email không hợp lệ')
    .normalizeEmail()
    .isLength({ max: 100 })
    .withMessage('Email không được quá 100 ký tự'),

  // Validate mật khẩu
  body('password')
    .isLength({ min: 8, max: 128 })
    .withMessage('Mật khẩu phải có từ 8-128 ký tự')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Mật khẩu phải chứa ít nhất 1 chữ thường, 1 chữ hoa, 1 số và 1 ký tự đặc biệt'),

  // Validate số điện thoại (optional)
  body('phone')
    .optional()
    .trim()
    .matches(/^(\+84|84|0)[1-9][0-9]{8}$/)
    .withMessage('Số điện thoại không hợp lệ. Ví dụ: 0123456789 hoặc +84123456789'),

  // Validate địa chỉ (optional)
  body('address')
    .optional()
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Địa chỉ phải có từ 5-200 ký tự')
    .matches(/^[a-zA-ZÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚĂĐĨŨƠàáâãèéêìíòóôõùúăđĩũơƯĂÂÊÔƠưăâêôơ0-9\s,.-]+$/)
    .withMessage('Địa chỉ chứa ký tự không hợp lệ'),

  handleValidationErrors
];

// Validation rules cho đăng nhập
const validateLogin = [
  // Validate email
  body('email')
    .trim()
    .isEmail()
    .withMessage('Email không hợp lệ')
    .normalizeEmail(),

  // Validate mật khẩu
  body('password')
    .notEmpty()
    .withMessage('Mật khẩu không được để trống')
    .isLength({ min: 1, max: 128 })
    .withMessage('Mật khẩu không được quá 128 ký tự'),

  handleValidationErrors
];

// Validation rules cho đổi mật khẩu
const validateChangePassword = [
  // Validate mật khẩu hiện tại
  body('current_password')
    .notEmpty()
    .withMessage('Mật khẩu hiện tại không được để trống'),

  // Validate mật khẩu mới
  body('new_password')
    .isLength({ min: 8, max: 128 })
    .withMessage('Mật khẩu mới phải có từ 8-128 ký tự')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Mật khẩu mới phải chứa ít nhất 1 chữ thường, 1 chữ hoa, 1 số và 1 ký tự đặc biệt'),

  handleValidationErrors
];

// Validation rules cho cập nhật thông tin cá nhân
const validateUpdateProfile = [
  // Validate tên
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Tên phải có từ 2-50 ký tự')
    .matches(/^[a-zA-ZÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚĂĐĨŨƠàáâãèéêìíòóôõùúăđĩũơƯĂÂÊÔƠưăâêôơ\s]+$/)
    .withMessage('Tên chỉ được chứa chữ cái và khoảng trắng'),

  // Validate số điện thoại
  body('phone')
    .optional()
    .trim()
    .matches(/^(\+84|84|0)[1-9][0-9]{8}$/)
    .withMessage('Số điện thoại không hợp lệ. Ví dụ: 0123456789 hoặc +84123456789'),

  // Validate địa chỉ
  body('address')
    .optional()
    .trim()
    .isLength({ min: 5, max: 200 })
    .withMessage('Địa chỉ phải có từ 5-200 ký tự')
    .matches(/^[a-zA-ZÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚĂĐĨŨƠàáâãèéêìíòóôõùúăđĩũơƯĂÂÊÔƠưăâêôơ0-9\s,.-]+$/)
    .withMessage('Địa chỉ chứa ký tự không hợp lệ'),

  handleValidationErrors
];

module.exports = {
  validateRegister,
  validateLogin,
  validateChangePassword,
  validateUpdateProfile,
  handleValidationErrors
};

