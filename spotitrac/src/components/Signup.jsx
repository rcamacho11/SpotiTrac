// Sign up (Figma: Sign up). Spotify connects at the next stop, on Home.
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from './AuthLayout';
import Icon from './ui/Icon';
import { register } from '../services/api';

export const MIN_PASSWORD = 8;

export function validateSignup({ username, email, password, confirmPassword }) {
  if (!username.trim()) return 'Pick a username.';
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) return 'Enter a valid email address.';
  if (password.length < MIN_PASSWORD) return `Passwords need at least ${MIN_PASSWORD} characters.`;
  if (password !== confirmPassword) return 'Passwords do not match.';
  return '';
}

const Signup = ({ setAuth }) => {
  const [inputs, setInputs] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const onChange = (e) => setInputs({ ...inputs, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    const problem = validateSignup(inputs);
    setError(problem);
    if (problem) return;

    setIsLoading(true);
    try {
      await register(inputs.username.trim(), inputs.email.trim(), inputs.password);
      setAuth(true);
      navigate('/home');
    } catch (err) {
      setError(err.message || 'Could not create your account.');
      setIsLoading(false);
    }
  };

  const field = (name, label, type, placeholder, autoComplete) => (
    <div className="field">
      <label htmlFor={name} className="field__label t-overline">{label}</label>
      <input
        className="input"
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        value={inputs[name]}
        onChange={onChange}
        required
        disabled={isLoading}
      />
    </div>
  );

  return (
    <AuthLayout
      headline="Get your ticket."
      intro="One account for your journal. Spotify connects at the next stop."
      title="Create your account"
      stub={
        <div className="auth-stub-row">
          <span>Already riding?</span>
          <Link to="/login">
            Log in <Icon name="arrow-right" size={16} />
          </Link>
        </div>
      }
    >
      {error && <p className="form-error" role="alert">{error}</p>}
      <form onSubmit={onSubmit} className="auth-form" noValidate>
        {field('username', 'Username', 'text', 'trackrider', 'username')}
        {field('email', 'Email', 'email', 'you@example.com', 'email')}
        <div className="auth-form__row">
          {field('password', 'Password', 'password', `${MIN_PASSWORD}+ characters`, 'new-password')}
          {field('confirmPassword', 'Confirm', 'password', 'Once more', 'new-password')}
        </div>
        <button type="submit" className="btn btn--primary btn--block" disabled={isLoading}>
          {isLoading ? 'Signing up…' : 'Sign up'} <Icon name="arrow-right" size={16} />
        </button>
      </form>
    </AuthLayout>
  );
};

export default Signup;
