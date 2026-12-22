import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import CreateGroup from './index';
import { getEmailList } from '../../../services/auth';
import { createGroupService } from '../../../services/groupServices';

jest.mock('../../../services/auth', () => ({ getEmailList: jest.fn() }));
jest.mock('../../../services/groupServices', () => ({ createGroupService: jest.fn() }));
jest.mock('../../../theme/hooks/useResponsive', () => () => true);
jest.mock('../../loading', () => () => <div>Loading</div>);

beforeEach(() => {
  localStorage.setItem('profile', JSON.stringify({ emailId: 'owner@example.com' }));
  jest.resetAllMocks();
});

afterEach(() => localStorage.removeItem('profile'));

test('shows a retry option when the member list cannot be loaded', async () => {
  getEmailList
    .mockImplementationOnce(async (setAlert, setMessage) => {
      setAlert(true);
      setMessage('Could not load group members.');
      return null;
    })
    .mockResolvedValueOnce({ data: { user: ['owner@example.com'] } });

  render(<CreateGroup />);

  expect(await screen.findByText('Could not load group members.')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Create Group' }).disabled).toBe(true);

  fireEvent.click(screen.getByRole('button', { name: 'Retry loading members' }));
  await waitFor(() => expect(screen.getByRole('button', { name: 'Create Group' }).disabled).toBe(false));
});

test('keeps the form open and shows the server error when group creation fails', async () => {
  getEmailList.mockResolvedValue({ data: { user: ['owner@example.com'] } });
  createGroupService.mockImplementation(async (values, setAlert, setMessage) => {
    setAlert(true);
    setMessage('Group creation failed.');
    return false;
  });

  render(<CreateGroup />);
  await screen.findByRole('button', { name: 'Create Group' });
  fireEvent.change(screen.getByLabelText('Group Name'), { target: { value: 'Trip' } });
  fireEvent.mouseDown(screen.getByLabelText('Currency'));
  fireEvent.click(screen.getByRole('option', { name: /INR/ }));
  fireEvent.mouseDown(screen.getByLabelText('Category'));
  fireEvent.click(screen.getByRole('option', { name: 'Trip' }));
  fireEvent.click(screen.getByRole('button', { name: 'Create Group' }));

  expect(await screen.findByText('Group creation failed.')).toBeTruthy();
  expect(createGroupService).toHaveBeenCalledTimes(1);
});
