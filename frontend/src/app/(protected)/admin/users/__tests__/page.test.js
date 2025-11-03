import React from 'react';
import { render, screen } from '@testing-library/react';
import ManageUsersPage from '../page';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import axiosInstance from '@/lib/axiosInstance';
import Link from 'next/link';

jest.mock('@/context/AuthContext');
jest.mock('next/navigation');
jest.mock('@/lib/axiosInstance');

describe('ManageUsersPage', () => {
  it('renders the correct edit link for each user', async () => {
    const mockUser = { id: 1, fullName: 'Test User', loginId: 'test', email: 'test@example.com', role: 'admin' };
    const mockUsers = [
      { id: 2, fullName: 'User 1', loginId: 'user1', email: 'user1@example.com', role: 'user' },
      { id: 3, fullName: 'User 2', loginId: 'user2', email: 'user2@example.com', role: 'editor' },
    ];
    useAuth.mockReturnValue({ user: mockUser, authLoading: false });
    useRouter.mockReturnValue({ push: jest.fn() });
    axiosInstance.get.mockResolvedValue({ data: mockUsers });

    render(<ManageUsersPage />);

    await screen.findByText('User 1');

    const editLinks = screen.getAllByRole('link', { name: /edit/i });
    expect(editLinks[0]).toHaveAttribute('href', '/admin/users/edit/2');
    expect(editLinks[1]).toHaveAttribute('href', '/admin/users/edit/3');
  });
});
