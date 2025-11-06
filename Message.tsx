
import React from 'react';
import { MessageType } from '../types';

interface MessageProps {
  type: MessageType;
  children: React.ReactNode;
}

const Message: React.FC<MessageProps> = ({ type, children }) => {
  const baseClasses = "p-3 rounded-md font-bold text-sm";
  const typeClasses = {
    [MessageType.Info]: 'bg-blue-900/50 text-blue-300 border border-blue-500',
    [MessageType.Success]: 'bg-green-900/50 text-green-300 border border-green-500',
    [MessageType.Error]: 'bg-red-900/50 text-red-300 border border-red-500',
    [MessageType.Warning]: 'bg-yellow-900/50 text-yellow-300 border border-yellow-500',
  };

  return (
    <div className={`${baseClasses} ${typeClasses[type]}`}>
      {children}
    </div>
  );
};

export default Message;
