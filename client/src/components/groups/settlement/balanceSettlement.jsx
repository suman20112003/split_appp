import { LoadingButton } from "@mui/lab";
import { Button, Grid, InputAdornment, TextField, Typography } from "@mui/material"
import useResponsive from '../../../theme/hooks/useResponsive';
import * as Yup from 'yup';
import { Form, FormikProvider, useFormik } from 'formik';
import { currencyFind } from "../../../utils/helper";
import Loading from "../../loading";
import { useState } from "react";
import { useParams } from "react-router-dom";
import { settlementService } from "../../../services/groupServices";
import AlertBanner from "../../AlertBanner";




const BalanceSettlement = ({ currencyType, settleTo, amount, handleClose }) => {
  const mdUp = useResponsive('up', 'md');
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(false)
  const [alertMessage, setAlertMessage] = useState()
  const params = useParams();

  //Formink schema 
  const settlementSchema = Yup.object().shape({
    settleTo: Yup.string().required('Settle to is required'),
    settleAmount: Yup.number().required('Amount is required').moreThan(0, 'Amount must be greater than zero').max(amount, "Max is " + amount)
  });

  const formik = useFormik({
    initialValues: {
      settleTo: settleTo,
      settleAmount: amount,
      groupId: params.groupId,
    },
    validationSchema: settlementSchema,
    onSubmit: async (values) => {
      setLoading(true)
      const response = await settlementService(values, setAlert, setAlertMessage)
      if(response?.data?.checkoutUrl){
        window.location.assign(response.data.checkoutUrl)
      } else {
        setLoading(false)
      }
    },
  });

  const { errors, touched, isSubmitting, handleSubmit, getFieldProps } = formik;

  return (
    loading ? <Loading/> :
    <>
      <Typography id="modal-modal-title" variant="h6" component="h2" mb={4}>
        Pay settlement with Stripe
      </Typography>
      <Typography variant="body2" mb={2}>
        The balance updates after Stripe confirms the payment.
      </Typography>
      <AlertBanner showAlert={alert} alertMessage={alertMessage} severity='error' />
      
      <FormikProvider value={formik}>
        <Form autoComplete="off" noValidate onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                name="settleTo"
                id="outlined-basic"
                type="text"
                label="Settlement to"
                variant="outlined"
                disabled
                {...getFieldProps('settleTo')}
                error={Boolean(touched.settleTo && errors.settleTo)}
                helperText={touched.settleTo && errors.settleTo}
              />
            </Grid>
            <Grid item xs={12}>

              <TextField
                fullWidth
                name="settleAmount"
                id="outlined-basic"
                type="number"
                label="Settlement Amount"
                variant="outlined"
                inputProps={{ min: 0.01, max: amount, step: 0.01 }}
                {...getFieldProps('settleAmount')}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      {currencyFind(currencyType)}
                    </InputAdornment>
                  ),
                }}

                error={Boolean(touched.settleAmount && errors.settleAmount)}
                helperText={touched.settleAmount && errors.settleAmount}
              />
            </Grid>

            {mdUp && <Grid item xs={0} md={6} />}
            <Grid item xs={6} md={3}>
              <Button fullWidth size="large" variant="outlined" onClick={handleClose}>
                Cancel
              </Button>
            </Grid>
            <Grid item xs={6} md={3}>
              <LoadingButton fullWidth size="large" type="submit" variant="contained" loading={isSubmitting}>
                Continue to payment
              </LoadingButton>
            </Grid>

          </Grid>
        </Form>
      </FormikProvider>
    </>
  )
}

export default BalanceSettlement