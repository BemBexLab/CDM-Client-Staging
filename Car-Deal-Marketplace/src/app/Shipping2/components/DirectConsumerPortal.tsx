// components/DirectConsumerPortal.tsx
import React from 'react';

const DirectConsumerPortal = () => {
  return (
    <div className="w-full h-screen flex flex-col" id='contact-section'>
      <div className="flex-1 py-4">
        <iframe
          src="https://b2b.sycnalportal.com/direct-consumer/MTI5QEAzMjk="
          style={{
            border: 'none',
            width: '100%',
            height: '100%',
            display: 'block',
          }}
          title="Direct Consumer Portal"
        />
      </div>
    </div>
  );
};

export default DirectConsumerPortal;