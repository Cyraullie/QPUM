# CONSUMMER DOCUMENTATION

what is in the `` is what the websocket return to the client

error are always return in this format
```
{
	"type": error,
	"message": `error_message`
}
```
I only write the error_message

## AT CONNECTION

if user is not is_authenticated:
`close with code 403`

if user don't have a verified email:
`close with code 403`

if the game does not exist:
`"Game does not exist."`

if the user is not subscribed to the room:
`"You didn't subscribed for that room."`

if everything worked:
`"connection enabled"`

## AT RECEIVE

### Expected data

``` 
{
	"type": "action",
	"action": "the action",
	"payload": {}	# if needed some action don't need payload
}
```

### Payload Error

if what is send is not a valid JSON:
`"Invalid JSON"`

if the message type is not action:
`"Unknown message type"`

if the action is not a string:
`"action isn't a string"`

if the action is not an admin action:
`"{action} is not a valid admin action."`

if the action is not an user action:
`"{action} is not a valid user action.`

if payload is not a dict:
`"invalid payload"`

### Admin action

#### start_game

##### error
if the pool don't have question in it:
`"the pool has no question"`

##### success
send to everyone:
```
{
	"type": "broadcast"
	"payload": {
		type: "question"
		message: {
				"type": `question.type`,
				"question": `question.question`
			}
	}
}
```

#### next_question

##### error

if the question is not finished:
`"Can't pass to the next question, the question is not yet finished"`

if it is the last question:
`"This is the last question"`

##### success
send to everyone:
```
{
	"type": "broadcast"
	"payload": {
		type: "question"
		message: {
				"type": `question.type`,
				"question": `question.question`
			}
	}
}
```

#### pause_question
send to everyone:
```
{
	"type": "broadcast"
	"payload": {
		type: "timer"
		message: {
				"duration_seconds": `duration of the question`,
				"started_at": `DateTime format`,
				"accumulated_pause": `FloatField`,
				"paused_at": `DateTime format`,
				"status": `idle/running/paused/stopped`
			}
	}
}
```

#### resolve_complain

##### expected payload
```
{
	"username": `username from the user complain`,
	"choice": `the choice of the admin to accept or deny the complain`
}
```

##### error

if the username or the choice are not strings:
`"invalid payload"`

if the username is not bound to a valid user:
`"This user is not in this game.`

##### success
send only to the complaining user
```
{
	"type": "broadcast"
	"payload": {
		type: "response_complain"
		message: {
				"complain": `the admin choice accepted/denied`
		}
	}
}
```

#### end_timer

##### error

if the question is not yet finished
`"The question is not yet finished."`

##### success
send to everyone:
```
{
	"type": "broadcast"
	"payload": {
		type: "answer"
		message: `question.answer`
	}
}
```

### USER ACTION

#### answer

##### expected payload
```
{
	"answer": `user answer`
}
```

##### error

if answer is not a string:
`"invalid payload"`

if the question is finished:
`"Time is up."`
##### success

###### if the answer is right
send to everyone
```
{
	"type": "broadcast"
	"payload": {
		type: "leaderboard"
		message: `a big array of game_team + point who is the leaderboard`
}
```
and
```
{
	"type": "correct",
	"message": "Correct response !"
}
```

###### if the answer is wrong
```
{
	"type": "incorrect",
	"message": "Incorrect response..."
}
```

###### if the team no longer have life:
```
{
	"type": "no_life",
	"message": "Game Over, no more life" 
}
```

#### complain

##### error

if the complain type is not question_false nor answer_right:
`"No valide complain."`

##### success
send to the admin
```
{
	"type": "broadcast"
	"payload": {
		type: "complain"
		message: {
			"complain": `the type of complain`,
			"game_team": `the game team info`,
			"username": `the username of the player making the complain`,
		}
}
```

