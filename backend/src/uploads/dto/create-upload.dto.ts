import { IsString, IsUrl, MaxLength } from 'class-validator';

export class CreateUploadDto {
  @IsUrl()
  fileUrl!: string;

  @IsString()
  @MaxLength(255)
  fileName!: string;
}
