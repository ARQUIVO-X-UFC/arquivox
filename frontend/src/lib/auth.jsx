// src/lib/auth.jsx

export const getLoginResult = ({ users, email, password }) => {
  if (!email || !password) {
    return { success: false, message: 'Preencha todos os campos.' };
  }

  const foundUser = users.find(
    (user) => user.email.toLowerCase() === email.toLowerCase()
  );

  if (!foundUser) {
    return { success: false, message: 'Este e-mail não está cadastrado.' };
  }

  if (foundUser.password !== password) {
    return { success: false, message: 'Senha incorreta.' };
  }

  return { success: true, user: foundUser };
};

export const getForgotPasswordResult = ({ users, email }) => {
  if (!email) {
    return { success: false, message: 'Por favor, preencha o campo de e-mail.' };
  }

  const foundUser = users.find(
    (user) => user.email.toLowerCase() === email.toLowerCase()
  );

  if (!foundUser) {
    return { success: false, message: 'Este e-mail não está cadastrado.' };
  }

  return { success: true, message: 'Um link de recuperação foi enviado para seu e-mail institucional.' };
};