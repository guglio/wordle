import './toast.css';

export const Toast = ({ message }: { message: string | null }) => {
  return (
    <div className='toast-region' role='status' aria-live='polite'>
      {message && <div className='toast'>{message}</div>}
    </div>
  );
};
