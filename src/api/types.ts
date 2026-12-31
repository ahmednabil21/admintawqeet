export interface ApiResponse<T> {
  success: boolean
  message: string | null
  errorCode: string | null
  data: T | null
}

export interface ApiError {
  code: string | null
  message: string
  status?: number
}

export interface AuthUser {
  token: string
  userId: string
  companyId: string | null
  role: string
  fullName: string
  email: string
  phone: string
  employeeId: string | null
  permissions?: string[]
}

export interface CompanySubscription {
  id: string
  name: string
  ownerName: string
  ownerPhone: string
  ownerEmail: string
  approvalStatus: string
  createdAt: string
  rejectionReason?: string | null
  subscriptionStartDate?: string | null
  subscriptionEndDate?: string | null
  planName?: string | null
  subscriptionStatus?: string | null
}

export interface Device {
  id: string
  employeeId: string
  deviceInstallationId: string
  platform: string
  deviceModel?: string | null
  osVersion?: string | null
  appVersion?: string | null
  registrationDate: string
  lastUsedDate?: string | null
  isActive: boolean
  revokedAt?: string | null
  attestationStatus: string
  attestationProvider?: string | null
  isTrusted: boolean
  authMethod: string
  credentialId?: string | null
}

export interface DeviceEvent {
  id: string
  employeeId: string
  deviceId?: string | null
  eventType: string
  deviceInstallationId?: string | null
  platform?: string | null
  reason?: string | null
  createdAt: string
}

export interface AttendanceRecord {
  id: string
  employeeId: string
  employeeName: string
  branchId?: string | null
  branchName?: string | null
  date: string
  checkInAt?: string | null
  checkOutAt?: string | null
  checkInLat?: number | null
  checkInLng?: number | null
  checkInPhotoUrl?: string | null
  checkOutLat?: number | null
  checkOutLng?: number | null
  checkOutPhotoUrl?: string | null
  checkInFaceScore?: number | null
  checkOutFaceScore?: number | null
  checkInDeviceId?: string | null
  checkOutDeviceId?: string | null
  checkInGpsAccuracy?: number | null
  checkOutGpsAccuracy?: number | null
  status: string
  isSurprise: boolean
  workedMinutes?: number | null
}

export interface EmployeeBranch {
  id: string
  name: string
  isPrimary: boolean
}

export interface Employee {
  id: string
  userId: string
  fullName: string
  phone: string
  email: string
  role: string
  departmentId?: string | null
  department?: string | null
  jobTitle?: string | null
  branchId?: string | null
  branchName?: string | null
  branchIds?: string[] | null
  branches?: EmployeeBranch[] | null
  shiftId?: string | null
  shiftName?: string | null
  baseSalary: number
  leaveBalanceDays: number
  avatarUrl?: string | null
  isActive: boolean
  dateOfBirth?: string | null
  hireDate?: string | null
  countryCode?: string | null
  countryName?: string | null
  province?: string | null
  managerId?: string | null
  managerName?: string | null
  attachments?: EmployeeAttachment[] | null
  clickUpUserId?: string | null
  permissions?: string[] | null
  permissionIds?: string[] | null
}

export interface EmployeeAttachment {
  id: string
  type: string
  fileName: string
  fileUrl: string
  contentType?: string | null
  createdAt: string
}

export interface Branch {
  id: string
  name: string
  latitude: number
  longitude: number
  radiusMeters: number
  employeesCount: number
  shiftsCount: number
}

export interface Department {
  id: string
  name: string
  managerId?: string | null
  managerName?: string | null
  employeesCount: number
}

export interface ShiftDaySchedule {
  dayOfWeek: number
  startTime: string
  endTime: string
}

export interface Shift {
  id: string
  branchId?: string | null
  branchName?: string | null
  name: string
  startTime: string
  endTime: string
  graceMinutes: number
  overtimeRate: number
  employeesCount: number
  days?: number[] | null
  applySameTimeToAllDays?: boolean
  defaultStartTime?: string | null
  defaultEndTime?: string | null
  daySchedules?: ShiftDaySchedule[] | null
}

export type CustodyCondition = 'Good' | 'NeedsMaintenance' | 'Excellent' | 'NotWorking'

export interface OfficeCustody {
  id: string
  employeeId: string
  employeeName: string
  companyId?: string
  name: string
  purpose: string
  quantity: number
  color: string
  receivedAt: string
  condition: CustodyCondition | string
  photoUrl?: string | null
  createdAt: string
  updatedAt?: string | null
}

export interface FaceStatus {
  employeeId: string
  employeeName: string
  isEnrolled: boolean
  activeTemplates: number
  lastEnrolledAt?: string | null
  averageQualityScore?: number | null
}

export interface DashboardSummary {
  totalEmployees: number
  presentCount: number
  lateCount: number
  absentCount: number
  onLeaveCount: number
  attendancePercentage: number
  myAttendance?: {
    checkedIn: boolean
    checkedOut: boolean
    checkInAt?: string | null
    checkOutAt?: string | null
    status?: string | null
  } | null
  recentTasks: Array<{
    id: string
    title: string
    status: string
    priority: string
    dueDate?: string | null
  }>
}

export interface LeaveItem {
  id: string
  employeeId: string
  employeeName: string
  type: string
  startDate: string
  endDate: string
  hoursCount?: number | null
  reason?: string | null
  status: string
  reviewedBy?: string | null
  reviewedAt?: string | null
  createdAt: string
}

export interface TaskAssignee {
  employeeId?: string | null
  name?: string | null
  clickUpUserId?: string | null
}

export interface TaskItem {
  id: string
  title: string
  description?: string | null
  status: string
  priority?: string | null
  dueDate?: string | null
  clickUpUrl?: string | null
  assignee?: TaskAssignee | null
  assignedTo?: string
  assignedToName?: string
  createdBy?: string
  createdAt?: string
}

export interface TaskStatusOption {
  name: string
  type?: string | null
}

export interface TaskSyncResult {
  linkedEmployees: number
  taskCount: number
  tasks: TaskItem[]
}

export interface PayrollItem {
  id: string
  employeeId: string
  employeeName: string
  month: number
  year: number
  baseSalary: number
  overtimeAmount: number
  bonuses: number
  deductions: number
  advancesDeduction: number
  netSalary: number
  status: string
  paidAt?: string | null
}

export interface Payslip extends PayrollItem {
  department?: string | null
  jobTitle?: string | null
  adjustments: Array<{
    id: string
    type: string
    amount: number
    note?: string | null
    date: string
  }>
}

export interface EmployeeRequest {
  id: string
  employeeId: string
  employeeName: string
  title: string
  description?: string | null
  requestDate: string
  status: string
  managerReply?: string | null
  reviewedBy?: string | null
  reviewedAt?: string | null
  createdAt: string
}

export interface MoneyItem {
  id: string
  employeeId: string
  employeeName: string
  amount: number
  note?: string | null
  date: string
  createdBy: string
  createdAt: string
}

export interface NotificationItem {
  id: string
  title: string
  body: string
  type: string
  referenceId?: string | null
  isRead: boolean
  createdAt: string
}

export interface PermissionDto {
  id: string
  code: string
  nameAr: string
  nameEn: string
  group: string
  description?: string | null
  isSystem: boolean
}

export interface UserPermissionsDto {
  userId: string
  permissions: string[]
  permissionIds: string[]
  items: PermissionDto[]
  usesRoleDefaults: boolean
}

export interface ReceiveNotificationPayload {
  notification: NotificationItem
  unreadCount: number
}

export interface EmployeeWallet {
  employeeId: string
  employeeName: string
  salaryBalance: number
  personalBalance: number
  personalCardNumber: string
  createdAt: string
}

export interface Profile {
  userId: string
  companyId?: string | null
  employeeId?: string | null
  fullName: string
  email: string
  phone: string
  role: string
  avatarUrl?: string | null
  department?: string | null
  jobTitle?: string | null
  dateOfBirth?: string | null
  hireDate?: string | null
  countryCode?: string | null
  countryName?: string | null
  province?: string | null
  baseSalary?: number | null
  permissions?: string[] | null
}

export interface Country {
  code: string
  name: string
}

export type EmployeeFormPayload = {
  fullName: string
  phone: string
  email: string
  password?: string
  role: string
  branchId: string
  branchIds?: string[]
  shiftId: string
  managerId?: string
  departmentId?: string
  department?: string
  jobTitle?: string
  baseSalary: number | string
  leaveBalanceDays: number | string
  dateOfBirth: string
  hireDate: string
  countryCode: string
  province?: string
  clickUpUserId?: string
  permissionIds?: string[]
  permissionCodes?: string[]
  photo?: File | null
  nationalIdOrPassport?: File | null
  residenceId?: File | null
  employmentContract?: File | null
  otherAttachments?: File[] | null
}

export interface AdvanceRequest {
  id: string
  employeeId: string
  employeeName: string
  title: string
  purpose: string
  amount: number
  remainingAmount: number
  notes?: string | null
  status: string
  reviewNote?: string | null
  reviewedAt?: string | null
  createdAt: string
}

export interface AdvanceBalance {
  approvedTotal: number
  remainingBalance: number
  spentFromAdvances: number
  personalWalletBalance: number
}

export interface WorkExpense {
  id: string
  employeeId: string
  employeeName: string
  name: string
  type: string
  quantity: number
  amount: number
  invoicePhotoUrl?: string | null
  notes?: string | null
  source: string
  createdAt: string
}

export interface ExpenseBalances {
  advanceBalance: number
  personalWalletBalance: number
}
