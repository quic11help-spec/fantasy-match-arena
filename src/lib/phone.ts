// Users log in with a 10-digit mobile number. Auth needs an email, so each
// number maps to a fixed internal address that never receives mail.
export function isValidPhone(phone: string) {
  return /^[6-9]\d{9}$/.test(phone);
}

export function phoneToEmail(phone: string) {
  return `${phone}@users.come.app`;
}

