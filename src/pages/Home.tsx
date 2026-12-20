
import {
  Search,
  ArrowRight,
  GraduationCap,
  Video,
  Code2,
  MessageCircle,
  CalendarDays,
  Star,
  CheckCircle2,
} from "lucide-react";

import AuthSection from "../components/common/AuthSection";
import Navbar from "../components/layout/Navbar";

const categories = [
  "All",
  "Education",
  "Entrepreneurship",
  "Arts & Creative",
  "Media & Production",
  "IT Services",
  "Healthcare",
  "Finance",
  "HR",
];

const mentors = [
  {
    name: "Alex Morgan",
    role: "Senior Software Engineer",
    company: "Google",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600",
    rating: "4.9",
    field: "Software Development",
  },
  {
    name: "Sarah Johnson",
    role: "Product Designer",
    company: "Microsoft",
    image:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600",
    rating: "5.0",
    field: "UI/UX Design",
  },
];

const testimonials = [
  {
    name: "Aarav Sharma",
    role: "Computer Science Student",
    image:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100",
    message:
      "My mentor helped me understand real-world software development. The one-on-one sessions made learning much easier.",
  },
  {
    name: "Priya Mehta",
    role: "Frontend Developer",
    image:
      "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=100",
    message:
      "The personal guidance and live coding sessions helped me improve my skills and prepare for interviews.",
  },
  {
    name: "Rahul Verma",
    role: "Engineering Student",
    image:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100",
    message:
      "Finding the right mentor changed my learning journey. I finally had someone to guide me through difficult concepts.",
  },
];

const steps = [
  {
    number: "01",
    title: "Create Your Profile",
    description: "Sign up and tell us about your learning goals.",
    icon: GraduationCap,
  },
  {
    number: "02",
    title: "Search a Mentor",
    description: "Explore experienced mentors and find your match.",
    icon: Search,
  },
  {
    number: "03",
    title: "Start Learning",
    description: "Join a private session and learn collaboratively.",
    icon: Video,
  },
];

function Home() {
  return (
    <div className="app">

      {/* Navbar */}
      <Navbar />

      {/* Category Navigation */}
      <div className="category-bar">
        <div className="container category-list">
          {categories.map((category) => (
            <a href="#mentors" key={category}>
              {category}
            </a>
          ))}
        </div>
      </div>

      {/* Hero Section */}
      <section className="hero">

        <div className="hero-background">
          <span className="floating-dot dot-one" />
          <span className="floating-dot dot-two" />
          <span className="floating-dot dot-three" />
          <span className="floating-dot dot-four" />
        </div>

        <div className="container hero-content">

          <span className="hero-badge">
            <GraduationCap size={16} />
            Your personal learning journey starts here
          </span>

          <h1>
            Having a Guide Can Make
            <br />
            All the <span>Difference.</span>
          </h1>

          <p>
            Discover experienced mentors from around the world.
            Expand your knowledge, develop your skills, and
            achieve your goals with personal guidance.
          </p>

          {/* Mentor Search */}
          <div className="hero-search">
            <Search size={20} />

            <input
              type="text"
              placeholder="What would you like to learn?"
            />

            <a href="#account" className="search-button">
              Find a Mentor
              <ArrowRight size={17} />
            </a>
          </div>

          {/* Featured Mentors */}
          <div className="hero-mentor-grid">

            {mentors.map((mentor) => (
              <div className="hero-mentor-card" key={mentor.name}>

                <img
                  src={mentor.image}
                  alt={mentor.name}
                />

                <div className="mentor-overlay">

                  <span className="mentor-rating">
                    <Star size={13} fill="currentColor" />
                    {mentor.rating}
                  </span>

                  <h3>{mentor.name}</h3>
                  <p>{mentor.role}</p>
                  <small>{mentor.company}</small>

                </div>
              </div>
            ))}

          </div>

          <div className="hero-trust">
            <span>
              <CheckCircle2 size={16} />
              Personal guidance
            </span>

            <span>
              <CheckCircle2 size={16} />
              Private sessions
            </span>

            <span>
              <CheckCircle2 size={16} />
              Learn at your pace
            </span>
          </div>

        </div>
      </section>

      {/* Testimonials */}
      <section className="testimonials section-padding">

        <div className="container">

          <div className="section-heading">
            <span className="section-label">
              COMMUNITY STORIES
            </span>

            <h2>Don't Just Take Our Word for It!</h2>

            <p>
              Hear what our learning community has to say.
            </p>
          </div>

          <div className="testimonial-grid">

            {testimonials.map((item) => (
              <article className="testimonial-card" key={item.name}>

                <div className="testimonial-stars">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={15}
                      fill="currentColor"
                    />
                  ))}
                </div>

                <p className="testimonial-message">
                  "{item.message}"
                </p>

                <div className="testimonial-author">

                  <img
                    src={item.image}
                    alt={item.name}
                  />

                  <div>
                    <h4>{item.name}</h4>
                    <span>{item.role}</span>
                  </div>

                </div>

              </article>
            ))}

          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="how-it-works section-padding">

        <div className="container">

          <div className="section-heading">
            <span className="section-label">
              SIMPLE PROCESS
            </span>

            <h2>How MentorHub Works</h2>

            <p>
              Three simple steps to begin your mentorship journey.
            </p>
          </div>

          <div className="steps-grid">

            {steps.map((step) => {
              const Icon = step.icon;

              return (
                <article className="step-card" key={step.number}>

                  <div className="step-icon">
                    <Icon size={29} />
                  </div>

                  <span className="step-number">
                    {step.number}
                  </span>

                  <h3>{step.title}</h3>

                  <p>{step.description}</p>

                </article>
              );
            })}

          </div>
        </div>
      </section>

      {/* Top Mentors */}
      <section
        className="top-mentors section-padding"
        id="mentors"
      >

        <div className="container">

          <div className="mentor-section-heading">

            <div>
              <span className="section-label">
                MEET OUR EXPERTS
              </span>

              <h2>Check Out the Top Mentors</h2>

              <p>
                Learn from people who have been there before.
              </p>
            </div>

            <a href="#account" className="view-all">
              Explore Mentors
              <ArrowRight size={17} />
            </a>

          </div>

          <div className="top-mentor-grid">

            {mentors.map((mentor) => (
              <article
                className="top-mentor-card"
                key={mentor.name}
              >

                <div className="top-mentor-image">

                  <img
                    src={mentor.image}
                    alt={mentor.name}
                  />

                  <span className="top-rating">
                    <Star size={13} fill="currentColor" />
                    {mentor.rating}
                  </span>

                </div>

                <div className="top-mentor-info">
                  <h3>{mentor.name}</h3>
                  <p>{mentor.role}</p>
                  <span>{mentor.company}</span>
                </div>

              </article>
            ))}

          </div>
        </div>
      </section>

      {/* Platform Features */}
      <section
        className="platform-features section-padding"
        id="features"
      >

        <div className="container">

          <div className="section-heading">
            <span className="section-label">
              LEARN TOGETHER
            </span>

            <h2>More Than Just Mentorship</h2>

            <p>
              Everything you need for an interactive learning session.
            </p>
          </div>

          <div className="features-grid">

            <article className="card feature-card">
              <Video size={30} />
              <h3>Video Sessions</h3>
              <p>
                Meet your mentor through real-time video calls.
              </p>
            </article>

            <article className="card feature-card">
              <Code2 size={30} />
              <h3>Shared Code Editor</h3>
              <p>
                Write and collaborate on code together.
              </p>
            </article>

            <article className="card feature-card">
              <MessageCircle size={30} />
              <h3>Live Chat</h3>
              <p>
                Communicate during your private sessions.
              </p>
            </article>

            <article className="card feature-card">
              <CalendarDays size={30} />
              <h3>Session Management</h3>
              <p>
                Organize and manage your mentorship sessions.
              </p>
            </article>

          </div>
        </div>
      </section>

      {/* Login and Registration */}
      <AuthSection />

      {/* Final CTA */}
      <section className="final-cta">

        <div className="container">

          <h2>
            Your Next Chapter Starts With the Right Mentor.
          </h2>

          <p>
            Find your mentor. Build your skills. Reach your goals.
          </p>

          <a href="#account" className="btn btn-primary">
            Get Started
            <ArrowRight size={18} />
          </a>

        </div>
      </section>

      {/* Footer */}
      <footer className="footer">

        <div className="container">

          <div className="footer-brand">
            <GraduationCap size={25} />
            <strong>MentorHub</strong>
          </div>

          <p>
            © 2026 MentorHub. All rights reserved.
          </p>

        </div>
      </footer>

    </div>
  );
}

export default Home;
