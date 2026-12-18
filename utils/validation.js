function validEmail(email) {
  return /^[a-zA-Z0-9._%+-]+@my\.cspc\.edu\.ph$/i.test(
    String(email || "").trim()
  );
}

module.exports = { validEmail };