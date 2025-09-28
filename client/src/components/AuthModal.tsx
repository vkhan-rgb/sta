import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Eye, EyeOff, Mail, Phone, User, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';

type Language = 'ru' | 'en' | 'uz';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: Language;
  defaultTab?: 'login' | 'register';
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

export default function AuthModal({ 
  isOpen, 
  onClose, 
  language = 'ru', 
  defaultTab = 'login',
  onSuccess = () => {},
  onError = () => {}
}: AuthModalProps) {
  const { login, register } = useAuth();
  const { t } = useLanguage();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loginData, setLoginData] = useState({ emailOrPhone: '', password: '' });
  const [registerData, setRegisterData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    licenseAccepted: false
  });

  // Auth handlers with real API integration
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      await login(loginData.emailOrPhone, loginData.password);
      onSuccess();
      onClose();
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (registerData.password !== registerData.confirmPassword) {
      onError('Passwords do not match');
      return;
    }
    
    if (!registerData.licenseAccepted) {
      onError('Please accept the license agreement');
      return;
    }
    
    setIsLoading(true);
    
    try {
      await register({
        email: registerData.email,
        phone: registerData.phone,
        fullName: registerData.fullName,
        password: registerData.password,
        licenseAccepted: registerData.licenseAccepted
      });
      onSuccess();
      onClose();
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md border-border/50 bg-card/95 backdrop-blur-lg">
        <Tabs defaultValue={defaultTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login" data-testid="tab-login">{t.login}</TabsTrigger>
            <TabsTrigger value="register" data-testid="tab-register">{t.register}</TabsTrigger>
          </TabsList>
          
          <TabsContent value="login">
            <Card className="border-0 bg-transparent">
              <CardHeader className="space-y-1">
                <CardTitle className="text-xl font-space">{t.loginTitle}</CardTitle>
                <CardDescription>{t.loginDesc}</CardDescription>
              </CardHeader>
              <form onSubmit={handleLogin}>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-emailOrPhone">{t.emailOrPhone || 'Email or Phone'}</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="login-emailOrPhone"
                        type="text"
                        placeholder="email@example.com or +1234567890"
                        className="pl-10 border-border/50 hover-elevate"
                        value={loginData.emailOrPhone}
                        onChange={(e) => setLoginData(prev => ({ ...prev, emailOrPhone: e.target.value }))}
                        data-testid="input-login-emailOrPhone"
                        required
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="login-password">{t.password}</Label>
                    <div className="relative">
                      <Input
                        id="login-password"
                        type={showPassword ? "text" : "password"}
                        className="pr-10 border-border/50 hover-elevate"
                        value={loginData.password}
                        onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                        data-testid="input-login-password"
                        required
                        disabled={isLoading}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                        data-testid="button-toggle-password"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col space-y-4">
                  <Button type="submit" className="w-full" data-testid="button-login-submit" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {t.loading || 'Loading...'}
                      </>
                    ) : (
                      t.login || 'Login'
                    )}
                  </Button>
                  <p className="text-sm text-muted-foreground text-center">
                    {t.noAccount}{' '}
                    <button
                      type="button"
                      className="text-primary hover:underline"
                      onClick={() => {}}
                      data-testid="link-to-register"
                    >
                      {t.signUp}
                    </button>
                  </p>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>
          
          <TabsContent value="register">
            <Card className="border-0 bg-transparent">
              <CardHeader className="space-y-1">
                <CardTitle className="text-xl font-space">{t.registerTitle}</CardTitle>
                <CardDescription>{t.registerDesc}</CardDescription>
              </CardHeader>
              <form onSubmit={handleRegister}>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="register-name">{t.fullName}</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="register-name"
                        placeholder="Иван Петров"
                        className="pl-10 border-border/50 hover-elevate"
                        value={registerData.fullName}
                        onChange={(e) => setRegisterData(prev => ({ ...prev, fullName: e.target.value }))}
                        data-testid="input-register-name"
                        required
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="register-email">{t.email}</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="register-email"
                        type="email"
                        placeholder="example@email.com"
                        className="pl-10 border-border/50 hover-elevate"
                        value={registerData.email}
                        onChange={(e) => setRegisterData(prev => ({ ...prev, email: e.target.value }))}
                        data-testid="input-register-email"
                        required
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="register-phone">{t.phone}</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="register-phone"
                        type="tel"
                        placeholder="+998 90 123 45 67"
                        className="pl-10 border-border/50 hover-elevate"
                        value={registerData.phone}
                        onChange={(e) => setRegisterData(prev => ({ ...prev, phone: e.target.value }))}
                        data-testid="input-register-phone"
                        required
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="register-password">{t.password}</Label>
                    <div className="relative">
                      <Input
                        id="register-password"
                        type={showPassword ? "text" : "password"}
                        className="pr-10 border-border/50 hover-elevate"
                        value={registerData.password}
                        onChange={(e) => setRegisterData(prev => ({ ...prev, password: e.target.value }))}
                        data-testid="input-register-password"
                        required
                        disabled={isLoading}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                        data-testid="button-toggle-register-password"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="register-confirm-password">{t.confirmPassword}</Label>
                    <div className="relative">
                      <Input
                        id="register-confirm-password"
                        type={showConfirmPassword ? "text" : "password"}
                        className="pr-10 border-border/50 hover-elevate"
                        value={registerData.confirmPassword}
                        onChange={(e) => setRegisterData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                        data-testid="input-register-confirm-password"
                        required
                        disabled={isLoading}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        data-testid="button-toggle-confirm-password"
                      >
                        {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="license-agreement"
                      checked={registerData.licenseAccepted}
                      onCheckedChange={(checked) => setRegisterData(prev => ({ ...prev, licenseAccepted: !!checked }))}
                      data-testid="checkbox-license"
                      disabled={isLoading}
                    />
                    <Label htmlFor="license-agreement" className="text-sm text-muted-foreground">
                      {t.agreeToLicense}
                    </Label>
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col space-y-4">
                  <Button type="submit" className="w-full" data-testid="button-register-submit" disabled={isLoading}>
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {t.loading}
                      </>
                    ) : (
                      t.register
                    )}
                  </Button>
                  <p className="text-sm text-muted-foreground text-center">
                    {t.hasAccount}{' '}
                    <button
                      type="button"
                      className="text-primary hover:underline"
                      onClick={() => {}}
                      data-testid="link-to-login"
                    >
                      {t.signIn}
                    </button>
                  </p>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}