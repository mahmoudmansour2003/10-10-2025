import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Wrench, 
  Hammer, 
  HardHat, 
  Zap, 
  ArrowLeft, 
  Home,
  Coffee,
  Clock,
  Sparkles,
  Construction
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Footer from '@/components/layout/Footer';

const UnderConstruction: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [progress, setProgress] = useState(0);
  const [currentTool, setCurrentTool] = useState(0);

  // Get the page name from the URL path
  const getPageName = () => {
    const path = location.pathname;
    if (path.includes('business')) return 'Business Solutions';
    if (path.includes('domestic')) return 'Domestic Solutions';
    if (path.includes('resources')) return 'Partner Resources';
    if (path.includes('contact')) return 'Partner Contact';
    if (path.includes('training')) return 'Training Center';
    if (path.includes('solutions')) return 'Solutions';
    if (path.includes('case-studies')) return 'Case Studies';
    if (path.includes('pricing')) return 'Pricing';
    if (path.includes('home-charging')) return 'Home Charging';
    if (path.includes('smart-devices')) return 'Smart Devices';
    if (path.includes('support')) return 'Support';
    return 'This Page';
  };

  const tools = [
    { icon: Wrench, name: 'Wrench', color: 'text-blue-500' },
    { icon: Hammer, name: 'Hammer', color: 'text-red-500' },
    { icon: HardHat, name: 'Hard Hat', color: 'text-yellow-500' },
    { icon: Zap, name: 'Energy', color: 'text-horizop-gold' },
    { icon: Construction, name: 'Construction', color: 'text-orange-500' },
  ];

  // Animate progress bar
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) return 0;
        return prev + 1;
      });
    }, 50);

    return () => clearInterval(interval);
  }, []);

  // Animate tools
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTool(prev => (prev + 1) % tools.length);
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const pageName = getPageName();

  return (
    <div className="min-h-screen bg-gradient-to-br from-horizop-navy via-horizop-navy to-horizop-gold">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center max-w-4xl mx-auto"
        >
          {/* Animated Tool Icon */}
          <motion.div
            key={currentTool}
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <div className="relative">
              <div className="w-32 h-32 mx-auto bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center border-2 border-horizop-gold/30">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                >
                  {React.createElement(tools[currentTool].icon, {
                    className: `w-16 h-16 ${tools[currentTool].color}`,
                  })}
                </motion.div>
              </div>
              
              {/* Sparkles around the icon */}
              {[...Array(8)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-2 h-2 bg-horizop-gold rounded-full"
                  style={{
                    top: '50%',
                    left: '50%',
                    transformOrigin: '0 0',
                  }}
                  animate={{
                    x: Math.cos((i * Math.PI) / 4) * 80 - 4,
                    y: Math.sin((i * Math.PI) / 4) * 80 - 4,
                    opacity: [0, 1, 0],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    delay: i * 0.1,
                  }}
                />
              ))}
            </div>
          </motion.div>

          {/* Main Content */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
          >
            <h1 className="text-6xl md:text-8xl font-bold text-white mb-6">
              <span className="text-horizop-gold">Under</span> Construction
            </h1>
            
            <h2 className="text-2xl md:text-3xl font-semibold text-white/90 mb-8">
              {pageName} is being built with ⚡ energy!
            </h2>
            
            <p className="text-xl text-white/80 mb-12 max-w-2xl mx-auto leading-relaxed">
              Our team of energy experts is working hard to bring you something amazing. 
              We're building the future of sustainable energy solutions, one component at a time.
            </p>
          </motion.div>

          {/* Progress Bar */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="mb-12 w-full max-w-md mx-auto"
          >
            <Card className="bg-white/10 backdrop-blur-sm border-horizop-gold/30">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <Clock className="w-5 h-5 text-horizop-gold" />
                    <span className="text-white font-semibold">Progress</span>
                  </div>
                  <span className="text-horizop-gold font-bold">{progress}%</span>
                </div>
                
                <div className="w-full bg-white/20 rounded-full h-3 mb-4">
                  <motion.div
                    className="bg-gradient-to-r from-horizop-gold to-yellow-400 h-3 rounded-full"
                    style={{ width: `${progress}%` }}
                    transition={{ duration: 0.1 }}
                  />
                </div>
                
                <div className="flex items-center justify-center space-x-2 text-white/70">
                  <Coffee className="w-4 h-4" />
                  <span className="text-sm">Powered by coffee and clean energy</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Fun Stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9, duration: 0.8 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 max-w-4xl mx-auto"
          >
            <Card className="bg-white/10 backdrop-blur-sm border-horizop-gold/30">
              <CardContent className="p-6 text-center">
                <Zap className="w-8 h-8 text-horizop-gold mx-auto mb-3" />
                <div className="text-2xl font-bold text-white">100%</div>
                <div className="text-white/70">Clean Energy</div>
              </CardContent>
            </Card>
            
            <Card className="bg-white/10 backdrop-blur-sm border-horizop-gold/30">
              <CardContent className="p-6 text-center">
                <Sparkles className="w-8 h-8 text-horizop-gold mx-auto mb-3" />
                <div className="text-2xl font-bold text-white">∞</div>
                <div className="text-white/70">Innovation</div>
              </CardContent>
            </Card>
            
            <Card className="bg-white/10 backdrop-blur-sm border-horizop-gold/30">
              <CardContent className="p-6 text-center">
                <HardHat className="w-8 h-8 text-horizop-gold mx-auto mb-3" />
                <div className="text-2xl font-bold text-white">24/7</div>
                <div className="text-white/70">Building</div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.8 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <Button
              onClick={() => navigate('/')}
              className="bg-horizop-gold text-horizop-navy hover:bg-horizop-gold/90 px-8 py-3 text-lg font-semibold"
            >
              <Home className="w-5 h-5 mr-2" />
              Back to Home
            </Button>
            
            <Button
              onClick={() => navigate(-1)}
              variant="outline"
              className="border-horizop-gold text-horizop-gold hover:bg-horizop-gold hover:text-horizop-navy px-8 py-3 text-lg font-semibold"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Go Back
            </Button>
          </motion.div>

          {/* Fun Message */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5, duration: 0.8 }}
            className="mt-12 text-center"
          >
            <p className="text-white/60 text-lg">
              "Building the future takes time, but we promise it'll be worth the wait! ⚡"
            </p>
            <p className="text-white/40 text-sm mt-2">
              - The HORIZOP Energy Team
            </p>
          </motion.div>
        </motion.div>
      </div>

      <Footer />
    </div>
  );
};

export default UnderConstruction;
