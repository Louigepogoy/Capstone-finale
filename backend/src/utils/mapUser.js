export function mapUser(u) {
  return {
    id: u.id,
    email: u.email,
    fullName: u.full_name,
    phone: u.phone,
    role: u.role,
    licenseNumber: u.license_number,
    licenseFrontUrl: u.license_front_url,
    licenseBackUrl: u.license_back_url,
    selfieUrl: u.selfie_url,
    verificationStatus: u.verification_status || "pending",
  };
}
