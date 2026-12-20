import React, { useState } from 'react';
import { auth, signInWithEmailAndPassword, createUserWithEmailAndPassword, googleProvider, signInWithPopup } from '../firebase';
import wasabiLogoImg from '../assets/wasabi-white-logo.png';

export default function AuthScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // 이메일/비밀번호 제출 핸들러
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    try {
      if (isLoginMode) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
      window.location.reload();
    } catch (error) {
      console.error(error);
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Google(Gmail) 간편 로그인 핸들러
  const handleGoogleLogin = async () => {
    setErrorMessage('');
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      window.location.reload();
    } catch (error) {
      console.error(error);
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[var(--navy-900)] text-white p-4">
      <div className="mb-8 text-center">
        <img
          src={wasabiLogoImg}
          alt="WASA:BI"
          draggable={false}
          className="h-20 sm:h-24 w-auto mx-auto object-contain drop-shadow-[0_6px_16px_rgba(0,0,0,0.32)] select-none"
        />
        <p className="text-sm text-gray-300 mt-3">현실에서 배우고, 가상세계에서 경험하다</p>
      </div>

      <div className="w-full max-w-sm bg-white text-gray-900 p-6 rounded-2xl shadow-2xl card-2d">
        <h2 className="text-2xl font-bold mb-4 text-center text-[var(--navy-900)]">
          {isLoginMode ? '로그인' : '회원가입'}
        </h2>

        {errorMessage && (
          <div className="mb-4 p-3 bg-red-100 text-red-600 text-xs rounded-xl border border-red-200">
            {errorMessage}
          </div>
        )}

        {/* 구글 로그인 버튼 */}
        <button 
          type="button"
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full mb-4 flex items-center justify-center gap-3 py-3 px-4 border-2 border-gray-200 rounded-xl font-bold text-gray-700 hover:bg-gray-50 transition-all text-sm"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.13 0-5.78-2.11-6.73-4.96H1.19v3.15C3.17 21.36 7.23 24 12 24z"/>
            <path fill="#FBBC05" d="M5.27 14.24c-.25-.72-.39-1.5-.39-2.24s.14-1.52.39-2.24V6.61H1.19C.43 8.14 0 9.88 0 11.7s.43 3.56 1.19 5.09l4.08-2.55z"/>
            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.23 0 3.17 2.64 1.19 6.61l4.08 3.15c.95-2.85 3.6-4.96 6.73-4.96z"/>
          </svg>
          Google 계정으로 로그인
        </button>

        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-gray-200"></div>
          <span className="flex-shrink mx-4 text-gray-400 text-xs">또는 이메일로 시작하기</span>
          <div className="flex-grow border-t border-gray-200"></div>
        </div>

        <form onSubmit={handleSubmit} className="mt-2">
          <div className="mb-4">
            <label className="block text-sm font-semibold mb-1">이메일</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-[var(--yellow-500)] text-sm"
              placeholder="example@email.com"
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-semibold mb-1">비밀번호 (6자리 이상)</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full p-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-[var(--yellow-500)] text-sm"
              placeholder="비밀번호를 입력하세요"
            />
          </div>

          <div className="flex gap-3">
            <button 
              type="submit" 
              disabled={loading}
              className="flex-1 bg-[var(--navy-900)] text-white py-3 rounded-xl font-bold btn-2d hover:opacity-90 disabled:opacity-50"
            >
              {loading ? '처리중...' : (isLoginMode ? '로그인' : '가입하기')}
            </button>
            
            <button 
              type="button" 
              onClick={() => setIsLoginMode(!isLoginMode)}
              className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-bold border-2 border-gray-200 hover:bg-gray-200 text-sm"
            >
              {isLoginMode ? '회원가입' : '로그인으로'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}