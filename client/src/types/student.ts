export type Gender = "Male" | "Female" | "Other";

export type BloodGroup =
  | "A+"
  | "A-"
  | "B+"
  | "B-"
  | "O+"
  | "O-"
  | "AB+"
  | "AB-";

export type SocialLinks = {
  linkedIn?: string | null;
  github?: string | null;
  portfolio?: string | null;
};

export interface Student {
  _id: string;
  studentId: string;
  firstName: string;
  lastName?: string;
  fullName: string;
  dob: string;
  gender: Gender;
  email: string;
  mobile: string;
  alternateMobile?: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  country: string;
  pin: string;
  course: string;
  batch: string;
  enrollmentDate: string;
  rollNumber?: string;
  guardianName: string;
  emergencyContactName: string;
  emergencyContactNumber: string;
  guardianEmail?: string;
  bloodGroup?: BloodGroup;
  skills: string[];
  languages: string[];
  previousEducation?: string;
  percentage?: number;
  hobbies?: string;
  socialLinks?: SocialLinks;
  photoFilename: string;
  photoUrl: string;
  createdAt: string;
  updatedAt: string;
}
