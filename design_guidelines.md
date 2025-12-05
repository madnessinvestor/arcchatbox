# Design Guidelines: Web3 Message Sender

## Design Approach
**Selected Approach:** Design System (Minimal Web3 Pattern)  
**Reference:** Inspired by Uniswap's clean, functional interface and MetaMask's trustworthy design language  
**Principles:** Trust, clarity, and immediate feedback for blockchain interactions

## Typography
- **Primary Font:** Inter (Google Fonts)
- **Headings:** 
  - Main title: text-3xl font-bold
  - Section headers: text-xl font-semibold
  - Labels: text-sm font-medium uppercase tracking-wide
- **Body:** text-base leading-relaxed
- **Monospace (addresses):** font-mono text-sm for wallet addresses and transaction hashes

## Layout System
**Spacing Primitives:** Tailwind units of 2, 4, 6, and 8  
**Container:** max-w-md mx-auto (single-column centered card)  
**Padding:** p-6 for cards, p-4 for inner elements  
**Gaps:** gap-4 between form elements, gap-6 between sections

## Component Library

### Wallet Connection
- **Disconnected State:** Prominent "Connect Wallet" button (full width, large padding py-4)
- **Connected State:** 
  - Compact wallet address display with truncation (0x1234...5678)
  - Small "Disconnect" button
  - Connection status indicator (green dot + "Connected")

### Message Input
- **Textarea:** Multi-line input with border, rounded-lg, p-4, min-h-32
- **Character counter:** Below textarea showing message length
- **Placeholder:** "Enter your message to send to the blockchain..."

### Transaction Feedback
- **Status Cards:** Distinct states with icons
  - Pending: Loading spinner + "Transaction pending..."
  - Success: Checkmark + "Message sent!" + transaction hash link
  - Error: Warning icon + error message
- **Transaction Hash:** Clickable link to block explorer (Etherscan) with external link icon

### Buttons
- **Primary (Send Message):** Full width, py-3, rounded-lg, font-semibold
- **Secondary (Connect/Disconnect):** Outlined style
- **Disabled State:** Reduced opacity when wallet not connected or message empty

### Information Display
- **Contract Address Card:** Bordered box showing deployed contract address with copy icon
- **Network Badge:** Pill-shaped indicator (e.g., "Ethereum Mainnet", "Sepolia Testnet")

## Layout Structure
1. **Header:** App title + network badge (if connected)
2. **Wallet Section:** Connection button or connected wallet info
3. **Contract Info:** Display contract address being interacted with
4. **Message Form:** 
   - Label + textarea
   - Character counter
   - Send button
5. **Transaction Status:** Appears below form when transaction initiated
6. **Footer:** Small text with contract details

## Visual Hierarchy
- Center everything in a card with subtle shadow and border
- Use consistent border-radius of rounded-lg throughout
- Maintain clear visual separation between sections with spacing
- Status messages should be visually prominent with appropriate icon and background treatment

## Accessibility
- Clear focus states on all interactive elements
- ARIA labels for wallet connection status
- Screen reader announcements for transaction state changes
- Ensure sufficient contrast for all text and interactive elements

## Images
**No hero image needed** - This is a functional tool, not a marketing page. Visual focus should be on clear UI components and trust indicators (wallet icons, transaction status).

## Animations
- Minimal: Only loading spinner during pending transactions
- Smooth transition when switching between connected/disconnected states (200ms fade)
- Avoid distracting animations that could undermine trust in financial transactions