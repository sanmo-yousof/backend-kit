const normalizeEmail = (email) => {
  return String(email || "").trim().toLowerCase();
};

export default normalizeEmail;