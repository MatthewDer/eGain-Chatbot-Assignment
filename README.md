# eGain-Chatbot-Assignment

## Setup
1. Clone Git Repository
2. Open index.html with a browser

## Approach
This chatbot is modeled as a state machine/decision tree, where each state represents a goal and its respective conversation(s).
The main states are: intent (track/agent), asking for tracking ID, package lookup, and resolution. 
- At the beginning, the user can specify either "track" or directly escalate with "agent".
- Next, the user should input a package ID consisting of 6-12 letters and numbers.
- If an invalid ID is entered more than twice, the user is offered the ability to escalate to an agent.
- Finally, if a package is found but delayed, the user is offered to refund, reship, or escalate to an agent.

## Example Test Cases
| Input | Description | Result |
|------|-------------|--------|
| `111111` | Valid order ID | Order found, not delayed |
| `222222` | Valid order ID | Order found, delayed → reship/refund/agent |
| `ABCD1234` | Valid order ID | Order found, delivered |
| `123` | Invalid format | Validation error |
| `abc` | Invalid format | Validation error |
| `999999` | Valid format | Order not found |

## 🖼️ Screenshots / Examples

### Initial Greeting
![Initial greeting](screenshots/chatbot-greeting.png)

### Invalid Input Handling
![Invalid input handling](screenshots/chatbot-invalid-id.png)

### Delayed Order Resolution
![Delayed order resolution](screenshots/chatbot-delayed.png)
