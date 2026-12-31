import { locale } from '@/composables/useI18n'

const enLabels: Record<string, string> = {
  SuperAdmin: 'Super Admin',
  Admin: 'Company Admin',
  Manager: 'Manager',
  Employee: 'Employee',
  Pending: 'Pending',
  Approved: 'Approved',
  Rejected: 'Rejected',
  Suspended: 'Suspended',
  Replied: 'Replied',
  Present: 'Present',
  Late: 'Late',
  Absent: 'Absent',
  OnLeave: 'On Leave',
  Daily: 'Daily',
  Hourly: 'Hourly',
  Low: 'Low',
  Medium: 'Medium',
  High: 'High',
  Urgent: 'Urgent',
  InProgress: 'In Progress',
  Completed: 'Completed',
  Cancelled: 'Cancelled',
  Draft: 'Draft',
  Calculated: 'Calculated',
  Paid: 'Paid',
  Advance: 'Advance',
  ManagerAdvance: 'Manager advance',
  PersonalWallet: 'Personal wallet',
  Bonus: 'Bonus',
  Deduction: 'Deduction',
  Penalty: 'Penalty',
  Active: 'Active',
  Expired: 'Expired',
  NativeEcdsa: 'Native device',
  WebAuthn: 'Passkey',
  Web: 'Web',
  Android: 'Android',
  iOS: 'iOS',
  Apple: 'Apple',
  Huawei: 'Huawei',
  Verified: 'Verified',
  Failed: 'Failed',
  SkippedDevelopment: 'Development',
  Register: 'Register',
  Revoke: 'Revoke',
  Disable: 'Disable',
  ReRegister: 'Re-register',
  Request: 'Request',
  Leave: 'Leave',
  Task: 'Task',
  Payroll: 'Payroll',
  Reward: 'Reward',
  SurpriseCheck: 'Surprise check',
}

const arLabels: Record<string, string> = {
  SuperAdmin: 'مدير المنصة',
  Admin: 'مدير الشركة',
  Manager: 'مدير',
  Employee: 'موظف',
  Pending: 'قيد الانتظار',
  Approved: 'موافق عليه',
  Rejected: 'مرفوض',
  Suspended: 'موقوف',
  Replied: 'تم الرد',
  Present: 'حاضر',
  Late: 'متأخر',
  Absent: 'غائب',
  OnLeave: 'في إجازة',
  Daily: 'يومي',
  Hourly: 'ساعي',
  Low: 'منخفضة',
  Medium: 'متوسطة',
  High: 'عالية',
  Urgent: 'عاجلة',
  InProgress: 'قيد التنفيذ',
  Completed: 'مكتملة',
  Cancelled: 'ملغاة',
  Draft: 'مسودة',
  Calculated: 'محتسب',
  Paid: 'مصروف',
  Advance: 'سلفة',
  ManagerAdvance: 'سلفة من المدير',
  PersonalWallet: 'محفظة شخصية',
  Bonus: 'مكافأة',
  Deduction: 'استقطاع',
  Penalty: 'غرامة',
  Active: 'نشط',
  Expired: 'منتهٍ',
  NativeEcdsa: 'جهاز أصلي',
  WebAuthn: 'مفتاح المرور',
  Web: 'ويب',
  Android: 'أندرويد',
  iOS: 'iOS',
  Apple: 'أبل',
  Huawei: 'هواوي',
  Verified: 'موثّق',
  Failed: 'فشل',
  SkippedDevelopment: 'تطوير',
  Register: 'تسجيل',
  Revoke: 'إلغاء',
  Disable: 'تعطيل',
  ReRegister: 'إعادة التسجيل',
  Request: 'طلب',
  Leave: 'إجازة',
  Task: 'مهمة',
  Payroll: 'راتب',
  Reward: 'مكافأة',
  SurpriseCheck: 'تفتيش مفاجئ',
}

export function labelOf(value?: string | null): string {
  if (!value) return '—'
  const table = locale.value === 'ar' ? arLabels : enLabels
  return table[value] ?? value
}

export function badgeClass(value?: string | null): string {
  const normalized = (value || '').trim().toLowerCase()
  if (normalized.includes('complete') || normalized.includes('done') || normalized === 'closed')
    return 'badge badge-success'
  if (normalized.includes('progress'))
    return 'badge badge-warning'
  if (normalized.includes('cancel'))
    return 'badge badge-danger'
  switch (value) {
    case 'Approved':
    case 'Present':
    case 'Completed':
    case 'Paid':
    case 'Active':
    case 'Verified':
    case 'WebAuthn':
      return 'badge badge-success'
    case 'Pending':
    case 'Late':
    case 'InProgress':
    case 'Calculated':
    case 'Draft':
      return 'badge badge-warning'
    case 'Rejected':
    case 'Absent':
    case 'Suspended':
    case 'Cancelled':
    case 'Expired':
    case 'Failed':
      return 'badge badge-danger'
    case 'Replied':
    case 'OnLeave':
    case 'NativeEcdsa':
      return 'badge badge-info'
    default:
      return 'badge badge-muted'
  }
}
