import { FC } from 'react';
import { BookOpen, Sparkles } from 'lucide-react';

const Community: FC = () => {
  return (
    <section id="community" className="section-padding bg-secondary/30">
      <div className="container-cafe">
        <div className="max-w-4xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-12">
            <span className="text-secondary-foreground font-medium tracking-widest uppercase text-sm">
              Faith & Community
            </span>
            <h2 className="font-heading text-4xl md:text-5xl text-foreground mt-4 mb-6">
              A Place of Rest
            </h2>
            <div className="divider-leaf" />
          </div>

          {/* Scripture Card */}
          <div className="card-cafe text-center mb-12">
            <BookOpen className="w-10 h-10 text-primary mx-auto mb-6" />
            <blockquote className="font-heading text-2xl md:text-3xl text-foreground italic leading-relaxed mb-6">
              "You prepare a table before me in the presence of my enemies;
              <br />
              you anoint my head with oil; my cup overflows."
            </blockquote>
            <cite className="text-muted-foreground font-medium not-italic">
              — Psalm 23:5
            </cite>
          </div>

          {/* Message */}
          <div className="text-center">
            <p className="text-lg text-muted-foreground leading-relaxed mb-6">
              Our name carries deep meaning. Psalm 23 speaks of God's abundant provision 
              and care—a table prepared, a cup overflowing. We aim to extend that same 
              hospitality to everyone who walks through our doors.
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed mb-8">
              This café is more than a coffee shop. It's a space where conversations happen, 
              where strangers become friends, and where anyone can find a moment of peace 
              in their busy day. No matter who you are or where you've been, you're 
              welcome here.
            </p>

            <div className="flex items-center justify-center gap-3 text-primary">
              <Sparkles className="w-5 h-5" />
              <span className="font-heading text-lg">
                Your table is ready.
              </span>
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Community;
