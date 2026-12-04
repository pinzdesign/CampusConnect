export interface JwtPayload {
  sub: number;
  institution_education_id: number;
  iat?: number;
  exp?: number;
}