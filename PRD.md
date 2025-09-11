# Decentralized Photo Sharing Platform

A decentralized Instagram alternative that empowers users to connect to self-hosted backends while enjoying a unified frontend experience.

**Experience Qualities**: 
1. **Empowering** - Users control their data by choosing their backend server
2. **Familiar** - Instagram-like interface that feels intuitive and comfortable
3. **Connected** - Seamless social interaction despite distributed infrastructure

**Complexity Level**: 
- Complex Application (advanced functionality, accounts)
- Requires user authentication, media upload/display, social features, and backend configuration management

## Essential Features

### Backend Configuration
- **Functionality**: Allow users to input and connect to their preferred backend server IP/URL
- **Purpose**: Enable decentralized data storage while maintaining a unified frontend experience
- **Trigger**: First-time app usage or switching servers via settings
- **Progression**: Enter backend URL → Validate connection → Save configuration → Proceed to authentication
- **Success criteria**: Successfully connects to valid backend, displays error for invalid endpoints

### User Authentication
- **Functionality**: Login/register with the configured backend server
- **Purpose**: Secure access to personal content and social features
- **Trigger**: Backend configured, user wants to access protected features
- **Progression**: Enter credentials → Authenticate with backend → Store auth token → Access main feed
- **Success criteria**: Successful login persists across sessions, logout clears credentials

### Photo Feed
- **Functionality**: Display chronological feed of photos from followed users
- **Purpose**: Core social media experience for content consumption
- **Trigger**: Successful authentication to main app screen
- **Progression**: Load feed → Display photos with metadata → Enable interactions → Infinite scroll
- **Success criteria**: Photos load efficiently, smooth scrolling, real-time updates

### Photo Upload
- **Functionality**: Upload photos with captions to the configured backend
- **Purpose**: Content creation and sharing with followers
- **Trigger**: User taps upload button/camera icon
- **Progression**: Select photo → Add caption → Upload to backend → Appear in feed
- **Success criteria**: Photos upload successfully, appear in user's profile and followers' feeds

### User Profiles
- **Functionality**: View user profiles with their photos and follower counts
- **Purpose**: Social discovery and personal content organization
- **Trigger**: Tap on username or profile picture
- **Progression**: Load profile → Display user info → Show photo grid → Enable follow/unfollow
- **Success criteria**: Profiles load quickly, accurate follower counts, grid layout works on all devices

## Edge Case Handling

- **Backend Offline**: Display cached content with offline indicator, queue uploads for retry
- **Invalid Backend URL**: Show clear validation errors with format examples
- **Large Photo Uploads**: Progress indicators with cancel option and size limits
- **Network Interruption**: Graceful retry mechanisms with user feedback
- **Authentication Expiry**: Automatic re-authentication prompts without data loss

## Design Direction

The design should feel modern and Instagram-familiar while emphasizing user empowerment through decentralization - clean, minimal interface that doesn't overwhelm users with technical complexity.

## Color Selection

Complementary (opposite colors) - Using a warm/cool contrast to create visual interest while maintaining Instagram's familiar feel.

- **Primary Color**: Deep Ocean Blue (oklch(0.45 0.15 240)) - Communicates trust and technical reliability
- **Secondary Colors**: Soft Gray (oklch(0.95 0.02 240)) for backgrounds and Charcoal (oklch(0.25 0.05 240)) for secondary text
- **Accent Color**: Vibrant Coral (oklch(0.65 0.18 25)) - Attention-grabbing highlight for CTAs and interactions
- **Foreground/Background Pairings**: 
  - Background White (oklch(1 0 0)): Charcoal text (oklch(0.25 0.05 240)) - Ratio 12.5:1 ✓
  - Primary Blue (oklch(0.45 0.15 240)): White text (oklch(1 0 0)) - Ratio 8.2:1 ✓
  - Accent Coral (oklch(0.65 0.18 25)): White text (oklch(1 0 0)) - Ratio 4.8:1 ✓
  - Card Gray (oklch(0.95 0.02 240)): Charcoal text (oklch(0.25 0.05 240)) - Ratio 11.8:1 ✓

## Font Selection

Clean, modern sans-serif that balances technical credibility with social media approachability - Inter provides excellent readability across devices.

- **Typographic Hierarchy**: 
  - H1 (App Title): Inter Bold/32px/tight letter spacing
  - H2 (Profile Names): Inter Semibold/20px/normal spacing
  - H3 (Section Headers): Inter Medium/16px/normal spacing
  - Body (Captions): Inter Regular/14px/relaxed line height
  - Small (Timestamps): Inter Regular/12px/muted color

## Animations

Subtle and functional animations that guide user attention without feeling flashy - emphasizing the reliability and professionalism of a decentralized platform.

- **Purposeful Meaning**: Smooth transitions communicate system responsiveness and build trust in the technical infrastructure
- **Hierarchy of Movement**: Photo uploads and backend connections deserve prominent loading states, while feed interactions use subtle hover effects

## Component Selection

- **Components**: Cards for posts, Dialog for backend configuration, Form for authentication, Avatar for profiles, Button variants for different action types, Input for server URLs with validation states
- **Customizations**: Photo grid component for profiles, upload progress component, backend status indicator, infinite scroll feed wrapper
- **States**: Upload buttons show progress states, backend connection shows validation feedback, authentication forms display loading and error states
- **Icon Selection**: Camera for upload, Server for backend config, Heart for likes, User for profiles, Settings for configuration
- **Spacing**: Consistent 16px base spacing with 8px for tight elements and 24px for section separation
- **Mobile**: Stack navigation for mobile with collapsible photo grids, bottom tab navigation, swipe gestures for photo viewing