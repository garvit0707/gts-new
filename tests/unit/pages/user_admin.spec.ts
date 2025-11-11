import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import UserAdmin from '~/pages/user_admin.vue'
import { setupApiMock } from '../../mocks/apiMocks'
import { mockUsers, mockGroups } from '../../mocks/mockData'

describe('UserAdmin Page', () => {
  let mockApi: ReturnType<typeof setupApiMock>

  beforeEach(() => {
    mockApi = setupApiMock()
  })

  it('should mount and load initial data', async () => {
    const wrapper = mount(UserAdmin, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field']
      }
    })

    await nextTick()

    // Check that API calls were made
    expect(mockApi.cognito.doCognitoCall).toHaveBeenCalledWith('list-users?limit=10')
    expect(mockApi.cognito.doCognitoCall).toHaveBeenCalledWith('list-groups')
  })

  it('should filter users by email', async () => {
    const wrapper = mount(UserAdmin, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field']
      }
    })

    await nextTick()

    // Set email filter
    const emailFilter = wrapper.vm.emailFilter = 'john'
    await nextTick()

    // Check that users are filtered
    const filteredUsers = wrapper.vm.users
    expect(filteredUsers.length).toBeLessThanOrEqual(mockUsers.length)
    expect(filteredUsers.every(u => u.Email.toLowerCase().includes('john'))).toBe(true)
  })

  it('should add user to group', async () => {
    const wrapper = mount(UserAdmin, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field']
      }
    })

    await nextTick()

    // Select a user
    wrapper.vm.selectedUser = mockUsers[0]
    wrapper.vm.selectedGroups = ['manager']

    // Add to group
    await wrapper.vm.addUserToGroups()

    // Verify API call
    expect(mockApi.cognito.doCognitoCall).toHaveBeenCalledWith('/add-user-to-group', {
      username: mockUsers[0].Username,
      groupName: 'manager'
    })

    // Verify user groups updated
    expect(wrapper.vm.selectedUser.groups).toContain('manager')
  })

  it('should remove user from group', async () => {
    const wrapper = mount(UserAdmin, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field']
      }
    })

    await nextTick()

    // Setup user and group to delete
    wrapper.vm.selectedUser = { ...mockUsers[0] }
    wrapper.vm.groupToDelete = 'admin'

    // Remove from group
    await wrapper.vm.deleteUserFromGroup()

    // Verify API call
    expect(mockApi.cognito.doCognitoCall).toHaveBeenCalledWith('/remove-user-from-group', {
      username: mockUsers[0].Username,
      groupName: 'admin'
    })

    // Verify group removed from user
    expect(wrapper.vm.selectedUser.groups).not.toContain('admin')
  })

  it('should reset user password', async () => {
    const wrapper = mount(UserAdmin, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field']
      }
    })

    await nextTick()

    // Setup user and password
    wrapper.vm.selectedUser = mockUsers[0]
    wrapper.vm.newUser.password = 'NewPassword123!'

    // Reset password
    await wrapper.vm.resetPassword()

    // Verify API call
    expect(mockApi.cognito.doCognitoCall).toHaveBeenCalledWith('/reset-user-password', {
      Username: mockUsers[0].Username,
      Password: 'NewPassword123!'
    })
  })

  it('should create new user', async () => {
    const wrapper = mount(UserAdmin, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field']
      }
    })

    await nextTick()

    // Setup new user data
    wrapper.vm.newUser = {
      email: 'newuser@example.com',
      password: 'TempPassword123!'
    }

    // Create user
    await wrapper.vm.createUser()

    // Verify API call
    expect(mockApi.cognito.doCognitoCall).toHaveBeenCalledWith('/create-user', {
      email: 'newuser@example.com',
      temporaryPassword: 'TempPassword123!'
    })
  })

  it('should handle pagination', async () => {
    const wrapper = mount(UserAdmin, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field']
      }
    })

    await nextTick()

    // Change page
    wrapper.vm.pagination.page = 2
    await nextTick()

    // Verify fetchMoreUsers was called
    expect(mockApi.cognito.doCognitoCall).toHaveBeenCalledWith(
      expect.stringContaining('list-users')
    )
  })

  it('should generate valid random password', () => {
    const wrapper = mount(UserAdmin, {
      global: {
        stubs: ['v-container', 'v-toolbar', 'v-data-table', 'v-dialog', 'v-btn', 'v-text-field']
      }
    })

    const password = wrapper.vm.generateRandomPassword()

    // Check password requirements
    expect(password.length).toBeGreaterThanOrEqual(9)
    expect(password.length).toBeLessThanOrEqual(13)
    expect(/[!@#$%^&*()_+~`|}{[\]:;?><,./-=]/.test(password)).toBe(true) // Has symbol
    expect(/[a-zA-Z0-9]/.test(password)).toBe(true) // Has alphanumeric
  })
})