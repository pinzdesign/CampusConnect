import { Transform } from 'class-transformer';
import {
  IsString,
  MinLength,
  MaxLength,
} from 'class-validator';

export class CreatePostDto {
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  title: string;

  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(1)
  @MaxLength(5000)
  content: string;
}