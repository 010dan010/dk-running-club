import { Link } from 'react-router-dom';
import {
  Building2,
  Gift,
  HeartHandshake,
  Mail,
  MapPin,
  PartyPopper,
  UserRound,
  Users,
} from 'lucide-react';

interface CommitteeMember {
  name: string;
  role: string;
  photo?: string;
}

const COMMITTEE: CommitteeMember[] = [
  { name: 'Jan Burbie', role: 'Chair', photo: '/images/committee/jan-burbie.jpg' },
  {
    name: 'Jane Sommerville',
    role: 'Membership Secretary',
    photo: '/images/committee/jane-sommerville.jpg',
  },
  { name: 'Pamela Edwards', role: 'Treasurer', photo: '/images/committee/pamela-edwards.jpg' },
  {
    name: 'Michelle Marney',
    role: 'Secretary & Welfare Officer',
    photo: '/images/committee/michelle-marney.jpg',
  },
  { name: 'Sue Payton', role: 'Female Club Rep', photo: '/images/committee/sue-payton.jpg' },
  {
    name: 'Vicky Williams',
    role: 'Female Club Rep & Media Officer',
    photo: '/images/committee/vicky-williams.jpg',
  },
  {
    name: 'Rob Langford',
    role: 'Male Cross Country Team Manager',
    photo: '/images/committee/rob-langford.jpg',
  },
  {
    name: 'Jane Campbell',
    role: 'DK10K Race Director',
    photo: '/images/committee/jane-campbell.jpg',
  },
  { name: 'Position Vacant', role: 'Kit Manager' },
  { name: 'Position Vacant', role: 'Female Cross Country Team Manager' },
];

const SOCIAL_PHOTOS = [
  { src: '/images/socials/social-1.jpg', alt: 'DK Running Club social evening' },
  { src: '/images/socials/social-2.jpg', alt: 'DK Running Club fancy dress group run' },
  { src: '/images/socials/social-3.jpg', alt: 'DK Running Club members celebrating together' },
  { src: '/images/socials/social-4.jpg', alt: 'DK Running Club clubhouse social' },
  { src: '/images/socials/social-5.jpg', alt: 'DK Running Club away day and social' },
  { src: '/images/socials/social-6.jpg', alt: 'DK Running Club awards and community event' },
];

export function ClubPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header */}
      <div className="bg-slate-950 text-white rounded-3xl p-8 sm:p-12 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: 'radial-gradient(circle at 85% 75%, #2563eb 0%, transparent 50%)',
          }}
        />
        <div className="relative max-w-3xl">
          <div className="inline-flex items-center gap-2 text-sky-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <HeartHandshake className="w-4 h-4" />
            Community &amp; Membership
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3">
            Socials, Membership Perks &amp; Committee
          </h1>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
            With our permanent home at Dudley Kingswinford Rugby Club, DK Running Club is as much
            about friendship, post-run cobs, and community volunteering as it is about the miles.
          </p>
        </div>
      </div>

      {/* Socials + Photo Gallery */}
      <section className="bg-white rounded-3xl border border-slate-200 p-8 shadow-xs space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center">
            <PartyPopper className="w-5 h-5" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900">The Social Side</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-slate-600 leading-relaxed">
          <p>
            Our runners regularly socialise after club runs in the DK Rugby Club bar area. Once a
            month we host a <strong>whole-club run</strong> where everyone runs a pre-selected route
            chosen by one of the run groups, then gathers back in the clubhouse for a cob and drinks.
          </p>
          <p>
            Highlights on the DK social calendar include our popular{' '}
            <strong>Halloween and Christmas fancy dress runs</strong> through Wall Heath and
            Kingswinford, charity events, quiz nights, our annual Christmas Do and Awards Evening,
            canoeing away days, and the legendary cob run to the Anchor!
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pt-2">
          {SOCIAL_PHOTOS.map((photo) => (
            <div
              key={photo.src}
              className="aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-xs"
            >
              <img
                src={photo.src}
                alt={photo.alt}
                loading="lazy"
                className="w-full h-full object-cover hover:scale-105 transition duration-300"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Membership Benefits */}
      <section>
        <h2 className="text-2xl font-extrabold text-slate-900 mb-6">
          Membership Benefits &amp; Perks
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center mb-4">
              <Building2 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg mb-3">Clubhouse &amp; Facilities</h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>• Free car park, showers, and changing rooms</li>
              <li>• Clubhouse bar access &amp; discounted room hire for members</li>
              <li>• 20% discount on the on-site family gym</li>
              <li>• Peaceful outdoor space (well-behaved dogs welcome outdoors)</li>
              <li>• No extra session fee on Tue/Thu runs or summer track nights</li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
              <Gift className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg mb-3">Discounts &amp; Affiliation</h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>• UKA / England Athletics race entry discounts</li>
              <li>• Exclusive London Marathon club ballot + Action Heart ballot</li>
              <li>• 10% off SportsShoes.com &amp; Up &amp; Running (Birmingham)</li>
              <li>• Free gate entry for DK Rugby 1st team home games</li>
              <li>• Member discounts with local partners &amp; club events</li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-4">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg mb-3">Volunteering &amp; Community</h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li>• Race marshalling for DK 10K &amp; Gavin Tipper 5K</li>
              <li>• Local litter picks around Wall Heath &amp; Kingswinford</li>
              <li>• Food bank collections &amp; charity fundraising</li>
              <li>• Volunteering earns points in the annual DK Grand Prix</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Meet the Committee */}
      <section>
        <div className="flex items-center gap-2 text-blue-700 text-xs font-bold uppercase tracking-wider mb-1">
          <Users className="w-4 h-4" />
          Run by Volunteers
        </div>
        <h2 className="text-2xl font-extrabold text-slate-900 mb-6">Meet the Committee</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
          {COMMITTEE.map((member) => {
            const vacant = !member.photo;
            return (
              <div
                key={`${member.role}-${member.name}`}
                className={`rounded-2xl border overflow-hidden flex flex-col ${
                  vacant
                    ? 'bg-slate-50 border-dashed border-slate-300'
                    : 'bg-white border-slate-200 shadow-xs'
                }`}
              >
                <div className="aspect-square w-full bg-slate-100 overflow-hidden flex items-center justify-center">
                  {member.photo ? (
                    <img
                      src={member.photo}
                      alt={`${member.name} — ${member.role}`}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <UserRound className="w-12 h-12 text-slate-300" />
                  )}
                </div>
                <div className="p-3.5 text-center flex-1 flex flex-col justify-center">
                  <div
                    className={`font-bold text-sm ${
                      vacant ? 'text-slate-500 italic' : 'text-slate-900'
                    }`}
                  >
                    {member.name}
                  </div>
                  <div className="text-xs text-blue-700 font-medium mt-0.5">{member.role}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Contact Card */}
      <section className="bg-blue-700 text-white rounded-3xl p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <h2 className="text-2xl font-extrabold">Contact DK Running Club</h2>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-blue-100">
            <a
              href="https://www.google.com/maps/search/?api=1&query=Dudley+Kingswinford+Rugby+Club,+Swindon+Road,+Wall+Heath,+DY6+0AW"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 hover:text-white underline underline-offset-2"
            >
              <MapPin className="w-4 h-4 text-sky-300" />
              Dudley Kingswinford Rugby Club, Swindon Road, Wall Heath DY6 0AW
            </a>
            <a
              href="mailto:dkrunning@mail.com"
              className="inline-flex items-center gap-2 hover:text-white underline underline-offset-2"
            >
              <Mail className="w-4 h-4 text-sky-300" />
              dkrunning@mail.com
            </a>
          </div>
        </div>
        <Link
          to="/signin?tab=request"
          className="px-6 py-3 rounded-xl bg-white text-blue-800 text-sm font-bold hover:bg-blue-50 transition self-start lg:self-center shrink-0"
        >
          Request Club Access
        </Link>
      </section>
    </div>
  );
}
