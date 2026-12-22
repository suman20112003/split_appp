import { useEffect, useState } from 'react';
import { Alert, Container, Link, Stack, Typography } from '@mui/material';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import { verifyEmail } from '../../services/auth';

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const [result, setResult] = useState({ loading: true, success: false, message: 'Verifying your email...' });
  const token = searchParams.get('token');

  useEffect(() => {
    let active = true;
    if (!token) {
      setResult({ loading: false, success: false, message: 'The verification link is missing its token.' });
      return () => { active = false; };
    }

    verifyEmail({ token })
      .then(({ data }) => {
        if (active) setResult({ loading: false, success: true, message: data.message });
      })
      .catch((error) => {
        if (active) {
          setResult({
            loading: false,
            success: false,
            message: error.response?.data?.message || 'Email verification failed. Please request a new link.'
          });
        }
      });

    return () => { active = false; };
  }, [token]);

  return (
    <Container maxWidth="sm">
      <Stack spacing={3} sx={{ py: 10 }}>
        <Typography variant="h4">Email verification</Typography>
        {!result.loading && <Alert severity={result.success ? 'success' : 'error'}>{result.message}</Alert>}
        {result.loading && <Typography>{result.message}</Typography>}
        <Link component={RouterLink} to="/">Return to sign in</Link>
      </Stack>
    </Container>
  );
}
