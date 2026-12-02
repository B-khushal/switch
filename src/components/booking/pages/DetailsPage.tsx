import React, { useState } from 'react';
import BookingLayout from './BookingLayout';
import CustomerInfoStep from '../steps/CustomerInfoStep';
import { CustomerDetails } from '../../../types/booking';
import { useNavigate } from '../../../router/router';

interface DetailsPageProps {
  customerDetails: CustomerDetails;
  onChangeDetails: (details: CustomerDetails) => void;
}

export default function DetailsPage({ customerDetails, onChangeDetails }: DetailsPageProps) {
  const navigate = useNavigate();
  const [validationError, setValidationError] = useState('');

  const handleNext = () => {
    if (!customerDetails.fullName.trim() || !customerDetails.email.includes('@')) {
      setValidationError('Please fill in required fields (Full Name & Valid Email).');
      return;
    }
    setValidationError('');
    navigate('/meet/review');
  };

  return (
    <BookingLayout
      currentStepIndex={3}
      stepTitle="Client Details"
      onBack={() => navigate('/meet/time')}
      onNext={handleNext}
      nextButtonText="Review Booking Summary"
    >
      {validationError && (
        <div
          role="alert"
          className="max-w-2xl mx-auto mb-4 px-4 py-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold text-center"
        >
          {validationError}
        </div>
      )}
      <CustomerInfoStep
        customerDetails={customerDetails}
        onChange={(updated) => {
          if (validationError) setValidationError('');
          onChangeDetails(updated);
        }}
      />
    </BookingLayout>
  );
}
