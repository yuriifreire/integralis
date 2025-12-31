/**
 * Validation utilities
 */

/**
 * Validate email format
 */
const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};

/**
 * Validate CPF (Brazilian tax ID)
 */
const isValidCPF = (cpf) => {
    if (!cpf) return true; // CPF is optional

    // Remove non-numeric characters
    cpf = cpf.replace(/[^\d]/g, '');

    if (cpf.length !== 11) return false;

    // Check if all digits are the same
    if (/^(\d)\1{10}$/.test(cpf)) return false;

    // Validate check digits
    let sum = 0;
    for (let i = 0; i < 9; i++) {
        sum += parseInt(cpf.charAt(i)) * (10 - i);
    }
    let checkDigit = 11 - (sum % 11);
    if (checkDigit >= 10) checkDigit = 0;
    if (checkDigit !== parseInt(cpf.charAt(9))) return false;

    sum = 0;
    for (let i = 0; i < 10; i++) {
        sum += parseInt(cpf.charAt(i)) * (11 - i);
    }
    checkDigit = 11 - (sum % 11);
    if (checkDigit >= 10) checkDigit = 0;
    if (checkDigit !== parseInt(cpf.charAt(10))) return false;

    return true;
};

/**
 * Validate phone number (Brazilian format)
 */
const isValidPhone = (phone) => {
    if (!phone) return true; // Phone is optional

    // Remove non-numeric characters
    const cleanPhone = phone.replace(/[^\d]/g, '');

    // Brazilian phone should have 10 or 11 digits (with area code)
    return cleanPhone.length >= 10 && cleanPhone.length <= 11;
};

/**
 * Validate date format (YYYY-MM-DD)
 */
const isValidDate = (dateString) => {
    if (!dateString) return true; // Date is optional

    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date);
};

/**
 * Format currency to BRL
 */
const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(value);
};

/**
 * Format date to Brazilian format
 */
const formatDate = (date) => {
    return new Date(date).toLocaleDateString('pt-BR');
};

module.exports = {
    isValidEmail,
    isValidCPF,
    isValidPhone,
    isValidDate,
    formatCurrency,
    formatDate
};
