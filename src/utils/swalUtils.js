import Swal from 'sweetalert2';

// Success message
export const showSuccess = (title, text = '') => {
  return Swal.fire({
    icon: 'success',
    title: title,
    text: text,
    timer: 3000,
    timerProgressBar: true,
    showConfirmButton: false
  });
};

// Error message
export const showError = (title, text = '') => {
  return Swal.fire({
    icon: 'error',
    title: title,
    text: text,
    timer: 5000,
    timerProgressBar: true,
    showConfirmButton: false
  });
};

// Warning message
export const showWarning = (title, text = '') => {
  return Swal.fire({
    icon: 'warning',
    title: title,
    text: text,
    timer: 4000,
    timerProgressBar: true,
    showConfirmButton: false
  });
};

// Info message
export const showInfo = (title, text = '') => {
  return Swal.fire({
    icon: 'info',
    title: title,
    text: text,
    timer: 3000,
    timerProgressBar: true,
    showConfirmButton: false
  });
};

// Confirmation dialog
export const showConfirm = (title, text = '') => {
  return Swal.fire({
    title: title,
    text: text,
    icon: 'question',
    showCancelButton: true,
    confirmButtonColor: '#3085d6',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Yes',
    cancelButtonText: 'Cancel'
  });
};