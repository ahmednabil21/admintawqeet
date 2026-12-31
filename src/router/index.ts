import { createRouter, createWebHistory } from 'vue-router'
import { PERM } from '@/composables/usePermission'
import { useAuthStore } from '@/stores/auth'

const companyRoles = ['Admin', 'Manager']

export const router = createRouter({
  history: createWebHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    { path: '/login', component: () => import('@/views/auth/LoginView.vue'), meta: { public: true } },
    { path: '/register', component: () => import('@/views/auth/RegisterView.vue'), meta: { public: true } },
    { path: '/otp', component: () => import('@/views/auth/OtpView.vue'), meta: { public: true } },
    { path: '/pending', component: () => import('@/views/auth/PendingView.vue'), meta: { public: true } },
    { path: '/subscription-expired', component: () => import('@/views/auth/SubscriptionExpiredView.vue'), meta: { public: true } },
    {
      path: '/',
      component: () => import('@/layouts/AppLayout.vue'),
      children: [
        { path: '', redirect: '/dashboard' },
        { path: 'dashboard', component: () => import('@/views/company/DashboardView.vue'), meta: { roles: companyRoles } },
        { path: 'branches', component: () => import('@/views/company/BranchesView.vue'), meta: { roles: companyRoles, permissions: [PERM.branchesManage] } },
        { path: 'shifts', component: () => import('@/views/company/ShiftsView.vue'), meta: { roles: companyRoles, permissions: [PERM.shiftsManage, PERM.workingHoursManage] } },
        { path: 'custodies', component: () => import('@/views/company/CustodyView.vue'), meta: { roles: companyRoles, permissions: [PERM.custodyView, PERM.custodyManage] } },
        { path: 'advances', component: () => import('@/views/company/AdvancesView.vue'), meta: { roles: companyRoles, permissions: [PERM.advancesView, PERM.advancesReview] } },
        { path: 'expenses', component: () => import('@/views/company/ExpensesView.vue'), meta: { roles: companyRoles, permissions: [PERM.expensesView, PERM.expensesManage] } },
        { path: 'departments', component: () => import('@/views/company/DepartmentsView.vue'), meta: { roles: companyRoles, permissions: [PERM.departmentsManage] } },
        { path: 'employees', component: () => import('@/views/company/EmployeesView.vue'), meta: { roles: companyRoles, permissions: [PERM.employeesView] } },
        { path: 'employees/new', component: () => import('@/views/company/EmployeeFormView.vue'), meta: { roles: companyRoles, permissions: [PERM.employeesCreate] } },
        { path: 'employees/:id/edit', component: () => import('@/views/company/EmployeeFormView.vue'), meta: { roles: companyRoles, permissions: [PERM.employeesUpdate] } },
        { path: 'employees/:id', component: () => import('@/views/company/EmployeeProfileView.vue'), meta: { roles: companyRoles, permissions: [PERM.employeesView] } },
        { path: 'employees/:id/face', component: () => import('@/views/company/EmployeeFaceView.vue'), meta: { roles: companyRoles, permissions: [PERM.facesManage] } },
        { path: 'employees/:id/devices', component: () => import('@/views/company/EmployeeDevicesView.vue'), meta: { roles: companyRoles, permissions: [PERM.devicesManage] } },
        { path: 'faces', component: () => import('@/views/company/FacesView.vue'), meta: { roles: companyRoles, permissions: [PERM.facesManage] } },
        { path: 'devices', component: () => import('@/views/company/DevicesView.vue'), meta: { roles: companyRoles, permissions: [PERM.devicesManage] } },
        { path: 'attendance', component: () => import('@/views/company/AttendanceView.vue'), meta: { roles: companyRoles, permissions: [PERM.attendanceView] } },
        { path: 'attendance/:id', component: () => import('@/views/company/AttendanceDetailView.vue'), meta: { roles: companyRoles, permissions: [PERM.attendanceView] } },
        { path: 'leaves', component: () => import('@/views/company/LeavesView.vue'), meta: { roles: companyRoles, permissions: [PERM.leavesView] } },
        { path: 'tasks', component: () => import('@/views/company/TasksView.vue'), meta: { roles: companyRoles, permissions: [PERM.tasksManage] } },
        { path: 'payroll', component: () => import('@/views/company/PayrollView.vue'), meta: { roles: companyRoles, permissions: [PERM.payrollManage] } },
        { path: 'payslip', component: () => import('@/views/company/PayslipView.vue'), meta: { roles: companyRoles, permissions: [PERM.payrollManage] } },
        { path: 'requests', component: () => import('@/views/company/RequestsView.vue'), meta: { roles: companyRoles, permissions: [PERM.requestsReview] } },
        { path: 'requests/:id', component: () => import('@/views/company/RequestDetailView.vue'), meta: { roles: companyRoles, permissions: [PERM.requestsReview] } },
        { path: 'rewards', component: () => import('@/views/company/RewardsView.vue'), meta: { roles: companyRoles, permissions: [PERM.rewardsManage] } },
        { path: 'deductions', component: () => import('@/views/company/DeductionsView.vue'), meta: { roles: companyRoles, permissions: [PERM.deductionsManage] } },
        { path: 'permissions', component: () => import('@/views/company/PermissionsView.vue'), meta: { roles: companyRoles, permissions: [PERM.permissionsView] } },
        { path: 'notifications', component: () => import('@/views/company/NotificationsView.vue'), meta: { roles: [...companyRoles, 'SuperAdmin'], permissions: [PERM.notificationsView] } },
        { path: 'profile', component: () => import('@/views/company/ProfileView.vue'), meta: { roles: [...companyRoles, 'SuperAdmin'] } },
        { path: 'settings', component: () => import('@/views/company/SettingsView.vue'), meta: { roles: [...companyRoles, 'SuperAdmin'] } },
        { path: 'documents', component: () => import('@/views/company/KitEmptyView.vue'), meta: { roles: companyRoles, kit: 'documents' } },
        { path: 'news', component: () => import('@/views/company/KitEmptyView.vue'), meta: { roles: companyRoles, kit: 'news' } },
        { path: 'report', component: () => import('@/views/company/ReportView.vue'), meta: { roles: companyRoles } },
        { path: 'performance', component: () => import('@/views/company/KitEmptyView.vue'), meta: { roles: companyRoles, kit: 'performance' } },
        { path: 'recruitment', component: () => import('@/views/company/KitEmptyView.vue'), meta: { roles: companyRoles, kit: 'recruitment' } },
        { path: 'help', component: () => import('@/views/company/KitEmptyView.vue'), meta: { roles: [...companyRoles, 'SuperAdmin'], kit: 'help' } },
        { path: 'super-admin/companies', component: () => import('@/views/superadmin/CompaniesView.vue'), meta: { roles: ['SuperAdmin'] } },
        { path: 'super-admin/companies/:id', component: () => import('@/views/superadmin/CompanyDetailView.vue'), meta: { roles: ['SuperAdmin'] } },
      ],
    },
  ],
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()
  if (to.meta.public) return true
  if (!auth.isAuthenticated) return '/login'
  if (auth.role === 'Employee') {
    auth.logout()
    return '/login'
  }
  const roles = to.meta.roles as string[] | undefined
  if (roles && !roles.includes(auth.role)) return auth.homePath()
  if (to.path === '/dashboard' && auth.role === 'SuperAdmin') return '/super-admin/companies'
  if (!auth.isSuperAdmin) {
    await auth.ensurePermissions()
    const needed = to.meta.permissions as string[] | undefined
    if (needed?.length && !auth.hasAnyPermission(needed)) return auth.homePath()
  }
  return true
})
