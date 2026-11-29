import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { register } from '@/features/auth/api';
import { RegisterForm } from '@/features/auth/components/RegisterForm';
import { axiosError } from '@/test-utils/axios-error';

const mockReplace = jest.fn();
jest.mock('next/navigation', () => ({ useRouter: () => ({ replace: mockReplace }) }));
jest.mock('@/features/auth/api');

async function fill(
  overrides: Partial<Record<'Name' | 'Email' | 'Password' | 'Confirm password', string>> = {},
) {
  const values = {
    Name: 'Jane Doe',
    Email: 'jane@example.com',
    Password: 'Str0ngPass',
    'Confirm password': 'Str0ngPass',
    ...overrides,
  };
  const user = userEvent.setup();
  for (const [label, value] of Object.entries(values)) {
    await user.type(screen.getByLabelText(label), value);
  }
  await user.click(screen.getByRole('button', { name: 'Create account' }));
}

describe('RegisterForm', () => {
  beforeEach(() => {
    mockReplace.mockClear();
    jest.mocked(register).mockReset();
  });

  it('TC-FE-REG: invalid input shows inline errors without calling the API', async () => {
    render(<RegisterForm />);

    await fill({ Name: 'J', Email: 'nope', Password: 'weak', 'Confirm password': 'other' });

    expect(await screen.findByText('Name must be at least 2 characters')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument();
    expect(
      screen.getByText('Password must be 8+ characters with upper-case, lower-case and a number'),
    ).toBeInTheDocument();
    expect(screen.getByText('Passwords do not match')).toBeInTheDocument();
    expect(register).not.toHaveBeenCalled();
  });

  it('TC-FE-REG: a 409 puts the duplicate-email message on the email field', async () => {
    jest.mocked(register).mockRejectedValue(axiosError(409, 'EMAIL_ALREADY_EXISTS'));
    render(<RegisterForm />);

    await fill();

    expect(
      await screen.findByText('An account with this email already exists.'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('Password')).toHaveValue('');
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('maps 422 details to the matching inputs', async () => {
    jest.mocked(register).mockRejectedValue(
      axiosError(422, 'VALIDATION_ERROR', {
        details: [
          { field: 'email', message: 'email must be shorter than or equal to 255 characters' },
        ],
      }),
    );
    render(<RegisterForm />);

    await fill();

    expect(
      await screen.findByText('email must be shorter than or equal to 255 characters'),
    ).toBeInTheDocument();
  });

  it('sends only name, email and password, then goes to login with a notice flag', async () => {
    jest.mocked(register).mockResolvedValue({ user: {} as never });
    render(<RegisterForm />);

    await fill();

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/login?registered=1'));
    expect(register).toHaveBeenCalledWith({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'Str0ngPass',
    });
  });
});
