import { FC } from 'react';
import { MapPin, Clock, Phone, Instagram } from 'lucide-react';
import cafeSeating from '@/assets/cafe-seating.jpg';

const Visit: FC = () => {
  const contactInfo = [
    {
      icon: MapPin,
      title: 'Location',
      details: ['CALAMBA BRANCH: Besides City College of Calamba Brgy. 7, Calamba, Laguna', 'LIPA BRANCH: Inside National University Lipa, Batangas'],
    },
    {
      icon: Clock,
      title: 'Hours',
      details: ['Monday - Sunday: 11AM - 12AM'],
    },
    {
      icon: Phone,
      title: 'Contact',
      details: ['+63 915 538 0243', '235psalms@gmail.com'],
    },
    {
      icon: Instagram,
      title: 'Social',
      details: ['@psalm23.5coffee', 'Follow for updates!'],
    },
  ];

  return (
    <section id="visit" className="section-padding bg-background">
      <div className="container-cafe">
        {/* Section Header */}
        <div className="text-center mb-16">
          <span className="text-secondary font-medium tracking-widest uppercase text-sm">
            Find Us
          </span>
          <h2 className="font-heading text-4xl md:text-5xl text-foreground mt-4 mb-6">
            Visit Our Café
          </h2>
          <div className="divider-leaf" />
        </div>

        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Image */}
          <div className="relative order-2 lg:order-1">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl">
              <img 
                src={cafeSeating} 
                alt="Cozy café seating with plants and warm lighting" 
                className="w-full h-auto object-cover"
              />
            </div>
            {/* Decorative elements */}
            <div className="absolute -bottom-4 -left-4 w-24 h-24 bg-secondary/40 rounded-full -z-10" />
            <div className="absolute -top-4 -right-4 w-16 h-16 bg-accent/30 rounded-full -z-10 animate-glow" />
          </div>

          {/* Contact Information */}
          <div className="order-1 lg:order-2">
            <p className="text-lg text-muted-foreground leading-relaxed mb-8">
              We'd love to welcome you to our cozy space. Drop by for a cup of coffee, 
              catch up with friends, or simply enjoy a peaceful moment surrounded by 
              greenery and warm light.
            </p>

            <div className="grid sm:grid-cols-2 gap-6">
              {contactInfo.map((info) => (
                <div 
                  key={info.title} 
                  className="p-6 rounded-2xl bg-secondary/20 hover:bg-secondary/30 transition-colors"
                >
                  <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center mb-4">
                    <info.icon className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <h3 className="font-heading text-lg font-semibold text-foreground mb-2">
                    {info.title}
                  </h3>
                  {info.details.map((detail, i) => (
                    <p key={i} className="text-muted-foreground text-sm">
                      {detail}
                    </p>
                  ))}
                </div>
              ))}
            </div>

            {/* CTA */}
            <div className="mt-8">
              <a 
                href="https://maps.app.goo.gl/gYpgP923dUijV5ZJ6" 
                target="_blank" 
                rel="noopener noreferrer"
                className="btn-accent inline-flex"
              >
                Get Directions
                <MapPin className="w-4 h-4 ml-2" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Visit;
