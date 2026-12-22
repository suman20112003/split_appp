import { useState } from 'react';
import { Alert, Container, Link, Stack, TextField, Typography } from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { Form, FormikProvider, useFormik } from 'formik';
import * as Yup from 'yup';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import { resetPassword } from '../../services/auth';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);
  const token = searchParams.get('token');
  const formik = useFormik({
    initialValues: { newPassword: '', confirmPassword: '' },
    validationSchema: Yup.object({
      newPassword: Yup.string().min(8, 'Password should be 8 characters minimum').required('Password is required'),
      confirmPassword: Yup.string().oneOf([Yup.ref('newPassword'), null], 'Passwords must match').required('Confirm your password')
    }),
    onSubmit: async ({ newPassword }) => {
      setError(false);
      setMessage('');
      try {
        const { data } = await resetPassword({ token, newPassword });
        setMessage(data.message);
      } catch (requestError) {
        setError(true);
        setMessage(requestError.response?.data?.message || 'Unable to reset your password.');
      }
    }
  });

  return (
    <Container maxWidth="sm">
      <Stack spacing={3} sx={{ py: 10 }}>
        <Typography variant="h4">Choose a new password</Typography>
        {!token && <Alert severity="error">This reset link is missing its token.</Alert>}
        {message && <Alert severity={error ? 'error' : 'success'}>{message}</Alert>}
        {token && (
          <FormikProvider value={formik}>
            <Form onSubmit={formik.handleSubmit}>
              <Stack spacing={3}>
                <TextField
                  fullWidth
                  label="New password"
                  type="password"
                  {...formik.getFieldProps('newPassword')}
                  error={Boolean(formik.touched.newPassword && formik.errors.newPassword)}
                  helperText={formik.touched.newPassword && formik.errors.newPassword}
                />
                <TextField
                  fullWidth
                  label="Confirm new password"
                  type="password"
                  {...formik.getFieldProps('confirmPassword')}
                  error={Boolean(formik.touched.confirmPassword && formik.errors.confirmPassword)}
                  helperText={formik.touched.confirmPassword && formik.errors.confirmPassword}
                />
                <LoadingButton type="submit" variant="contained" loading={formik.isSubmitting}>
                  Update password
                </LoadingButton>
              </Stack>
            </Form>
          </FormikProvider>
        )}
        <Link component={RouterLink} to="/">Return to sign in</Link>
      </Stack>
    </Container>
  );
}
