export interface RegisterUserBody {
  userName: string;
  email: string;
  password: string;
  name?: string;
}

export interface CreateUserBody {
  userName: string;
  email: string;
  password: string;
  name?: string;
}

export interface UpdateUserBody {
  userName?: string;
  email?: string;
  name?: string;
}
