import { Transform } from 'class-transformer';
import {
  IsOptional,
  IsString,
  MaxLength,
  IsIn,
} from 'class-validator';

export class QueryPostsDto {
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MaxLength(200)
  search?: string;

  @IsOptional()
  @IsIn(['name', 'date', 'popularity'])
  sort?: 'name' | 'date' | 'popularity';
}