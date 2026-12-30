import type { Employee, EmployeeBranch } from '@/api/types'

export function employeeBranches(employee: Pick<Employee, 'branchId' | 'branchName' | 'branchIds' | 'branches'>): EmployeeBranch[] {
  if (employee.branches?.length) return employee.branches
  const ids = employee.branchIds?.length ? employee.branchIds : employee.branchId ? [employee.branchId] : []
  return ids.map((id) => ({
    id,
    name: id === employee.branchId ? employee.branchName || id : id,
    isPrimary: id === employee.branchId,
  }))
}

export function employeeBranchNames(employee: Pick<Employee, 'branchId' | 'branchName' | 'branchIds' | 'branches'>): string[] {
  return employeeBranches(employee).map((item) => item.name).filter(Boolean)
}

export function employeeHasBranchName(employee: Pick<Employee, 'branchId' | 'branchName' | 'branchIds' | 'branches'>, name: string) {
  return employeeBranchNames(employee).includes(name)
}
