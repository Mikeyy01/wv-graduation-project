export type Inquiry = {
  name: string;
  email: string;
  role: string;
  channel: string;
  message: string;
  availability: string;
};
export type InquiryErrors = Partial<Record<keyof Inquiry, string>>;
export const emptyInquiry: Inquiry = {
  name: "",
  email: "",
  role: "",
  channel: "",
  message: "",
  availability: "",
};
export function validateInquiry(values: Inquiry, call: boolean): InquiryErrors {
  const errors: InquiryErrors = {};
  if (!values.name.trim()) errors.name = "Enter your name.";
  if (!values.email.trim())
    errors.email = "Enter your email address so we can reply.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
    errors.email = "Use an email address such as name@example.com.";
  if (!values.role) errors.role = "Choose the option that best describes you.";
  if (values.channel.trim()) {
    try {
      const u = new URL(values.channel.trim());
      if (!["http:", "https:"].includes(u.protocol)) throw new Error();
    } catch {
      errors.channel = "Use a full public link, starting with https://.";
    }
  }
  if (call && !values.availability.trim())
    errors.availability = "Suggest a day or time and include your time zone.";
  return errors;
}
