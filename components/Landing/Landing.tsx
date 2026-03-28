import React from 'react';
import Image from 'next/image';
import CSS from 'csstype';
import { signIn } from 'next-auth/react';

const backgroundProps: CSS.Properties = {
  backgroundImage: 'url(../images/backdrop_logo.png)',
  backgroundRepeat: 'no-repeat',
  backgroundSize: 'cover',
};

export const Landing = () => {
  return (
    <div
      className="md:items-center h-screen flex justify-center"
      style={backgroundProps}
    >
      <div className="welcomem mt-48 md:mt-0">
        <p className=" text-white text-center relative bottom-[20px] font-bold text-4xl sm:text-[65px] pb-6">
          B4G HelpQ
        </p>
        <p className="text-white text-center font-medium pb-8 px-2 text-lg sm:text-2xl">
          Get help and ask questions efficiently.
        </p>
        <div className="flex relative justify-center items-center top-[10px]">
          <a
            onClick={() => signIn('google')}
            className="py-4 px-8 bg-blue-500 text-white font-bold rounded-xl shadow-xl cursor-pointer"
          >
            Log in with Google
          </a>
        </div>
      </div>
      <div className="absolute flex justify-center bottom-8 w-full text-center">
        <a
          href="https://tacs.tamu.edu/"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Image
            src="/images/tacs.png"
            alt="cloudy background"
            width={100}
            height={100}
          />
        </a>
      </div>
    </div>
  );
};
