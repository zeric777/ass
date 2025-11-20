// test.tsx
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import Login from '../Login';
import Register from '../Register';
import { Homelist } from '../Homepage';

import axios from 'axios';

vi.mock('axios');

const mockedAxios = axios as unknown as {
  post: ReturnType<typeof vi.fn>;
  get: ReturnType<typeof vi.fn>;
  put: ReturnType<typeof vi.fn>;
  delete: ReturnType<typeof vi.fn>;
};

describe('Airbrb app tests (component + UI)', () => {
  let alertMock: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    vi.clearAllMocks();
    alertMock = vi.spyOn(window, 'alert').mockImplementation(() => {});
    localStorage.clear();
  });


//login test
  it('Login(Email, Password, Submit)', () => {
    render(
      <MemoryRouter>
        <Login setToken={() => {}} />
      </MemoryRouter>
    );

    // UI
    expect(screen.getByText('Welcome to Airbrb!')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /submit/i })).toBeInTheDocument();
  });

  it('Login use backend /user/auth/login ,pass email/password', async () => {
    mockedAxios.post = vi
      .fn()
      .mockResolvedValue({ data: { token: 'test-token' } });

    render(
      <MemoryRouter>
        <Login setToken={() => {}} />
      </MemoryRouter>
    );

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');
    const submitButton = screen.getByRole('button', { name: /submit/i });

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { value: '123456' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledTimes(1);
    });

    expect(mockedAxios.post).toHaveBeenCalledWith(
      'http://localhost:5005/user/auth/login',
      {
        email: 'test@example.com',
        password: '123456',
      }
    );
  });

//register test

  it('Register(diff password)', async () => {
    mockedAxios.post = vi.fn(); 

    render(
      <MemoryRouter>
        <Register setToken={() => {}} />
      </MemoryRouter>
    );

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');
    const confirmInput = screen.getByLabelText('Confirm_Password');
    const nameInput = screen.getByLabelText('Name');
    const registerButton = screen.getByRole('button', { name: /register/i });

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { value: '123456' } });
    fireEvent.change(confirmInput, { target: { value: '654321' } });
    fireEvent.change(nameInput, { target: { value: 'Tester' } });

    fireEvent.click(registerButton);

    await waitFor(() => {
      expect(alertMock).toHaveBeenCalledWith('Password not same!!!');
    });
    expect(mockedAxios.post).not.toHaveBeenCalled();
  });

  it('Register(empty password', async () => {
    mockedAxios.post = vi.fn();

    render(
      <MemoryRouter>
        <Register setToken={() => {}} />
      </MemoryRouter>
    );

    const emailInput = screen.getByLabelText('Email');
    const passwordInput = screen.getByLabelText('Password');
    const confirmInput = screen.getByLabelText('Confirm_Password');
    const nameInput = screen.getByLabelText('Name');
    const registerButton = screen.getByRole('button', { name: /register/i });

    fireEvent.change(emailInput, { target: { value: 'test@example.com' } });
    fireEvent.change(passwordInput, { target: { value: '' } });
    fireEvent.change(confirmInput, { target: { value: '' } });
    fireEvent.change(nameInput, { target: { value: 'Tester' } });

    fireEvent.click(registerButton);

    await waitFor(() => {
      expect(alertMock).toHaveBeenCalledWith('Please enter Password');
    });
    expect(mockedAxios.post).not.toHaveBeenCalled();
  });



  it('Homelist,if empty show "No listings are available!"', async () => {
    mockedAxios.get = vi.fn().mockResolvedValue({
      data: {
        listings: [],
      },
    });

    localStorage.setItem('token', '');
    localStorage.setItem('email', '');

    render(
      <MemoryRouter>
        <Homelist />
      </MemoryRouter>
    );

    // ui check
    await waitFor(() => {
      expect(
        screen.getByText('No listings are available!')
      ).toBeInTheDocument();
    });
    expect(mockedAxios.get).toHaveBeenCalled();
  });
});
