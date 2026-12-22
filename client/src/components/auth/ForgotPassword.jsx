import { useState } from 'react';
import { Alert, Container, Link, Stack, TextField, Typography } from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { Form, FormikProvider, useFormik } from 'formik';
import * as Yup from 'yup';
import { Link as RouterLink } from 'react-router-dom';
import { requestPasswordReset } from '../../services/auth';

export default function ForgotPassword() {
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);
  const formik = useFormik({
    initialValues: { emailId: '' },
    validationSchema: Yup.object({
      emailId: Yup.string().email('Enter a valid email address').required('Email is required')
    }),
    onSubmit: async ({ emailId }) => {
      setError(false);
      setMessage('');
      try {
        const { data } = await requestPasswordReset({ emailId });
        setMessage(data.message);
      } catch (requestError) {
        setError(true);
        setMessage(requestError.response?.data?.message || 'Unable to send a password reset email.');
      }
    }
  });

  return (
    <Container maxWidth="sm">
      <Stack spacing={3} sx={{ py: 10 }}>
        <Typography variant="h4">Reset your password</Typography>
        <Typography>Enter your account email. If the account exists, we will send a reset link.</Typography>
        {message && <Alert severity={error ? 'error' : 'success'}>{message}</Alert>}
        <FormikProvider value={formik}>
          <Form onSubmit={formik.handleSubmit}>
            <Stack spacing={3}>
              <TextField
                fullWidth
                label="Email address"
                type="email"
                {...formik.getFieldProps('emailId')}
                error={Boolean(formik.touched.emailId && formik.errors.emailId)}
                helperText={formik.touched.emailId && formik.errors.emailId}
              />
              <LoadingButton type="submit" variant="contained" loading={formik.isSubmitting}>
                Send reset link
              </LoadingButton>
            </Stack>
          </Form>
        </FormikProvider>
        <Link component={RouterLink} to="/">Return to sign in</Link>
      </Stack>
    </Container>
  );
}
