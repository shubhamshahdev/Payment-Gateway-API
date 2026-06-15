export interface RegisterDTO {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  companyName?: string;
  country?: string;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface AuthResponseDTO {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    merchantId: string | null;
  };
}

export interface RefreshTokenDTO {
  refreshToken: string;
}
