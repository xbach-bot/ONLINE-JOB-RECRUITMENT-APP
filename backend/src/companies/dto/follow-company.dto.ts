import { IsNotEmpty } from 'class-validator';

export class FollowCompanyDto {
  // Company id to follow/unfollow.
  @IsNotEmpty({ message: 'Company ID is required' })
  companyId: string;
}
