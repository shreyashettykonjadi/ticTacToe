
function Cell(){
    let value=0;
    const getValue=()=>value
    const putToken=(token)=>{if(value===0) value=token}
    return {getValue,putToken};
}

function GameBoard(){
    const cell=Cell()
    const board =[]
    for(let i=0;i<3;i++){
        board[i]=[]
        for(let j=0;j<3;j++){
            board[i][j]=Cell()
        }
    }

    const getBoard=() => board

    const placeToken=(row,col,token)=>{
        if(board[row][col].getValue()===0){
            board[row][col].putToken(token)
            return 0;
        }else{
            return 1;
        }
    }

    return {getBoard,placeToken};
}

function GameController(playerOne='Player One',playerTwo='Player Two'){
    const gameBoard = GameBoard()
    let validMove=0

    const player=[
        {name:playerOne,token:'X',backgroundColor: '#F28B82'},
        {name:playerTwo,token:'O',backgroundColor: '#AECBFA'}
    ]

    let currentPlayer=player[0]
    let gameOver=false

    const getCurrentPlayer=()=>currentPlayer
    const getBoard=()=>gameBoard.getBoard()

    const switchTurn=()=>{
        if(currentPlayer===player[0]){
            currentPlayer=player[1]
        }else{
            currentPlayer=player[0]
        }
    }

    const checkWinning=(row,col,token)=>{
        const directions=[[0,1],[1,0],[1,1],[1,-1]]
        const board=gameBoard.getBoard()

        for(let [dr,dc] of directions){
            let count=1
            for(let dir=-1;dir<=1;dir+=2){
                let r=row+dir*dr
                let c=col+dir*dc
                while(r>=0 && r<3 && c>=0 && c<3 && board[r][c].getValue()===token){
                    count++
                    r+=dir*dr
                    c+=dir*dc
                }
            }
            if(count>=3){
                return true;
            }
        }
        return false;
    }

    const playRound=(row,col)=>{
        if(validMove===9) return {status:'tie'}
        let token=currentPlayer.token
        if(gameOver) return {status:'over'}
        let status=gameBoard.placeToken(row,col,token)

        if(status===1) return {status:'invalid'}

        let won=checkWinning(row,col,token)
        if(won) {
            gameOver=true
            return {status:'won',winner:currentPlayer.name}
        }
        switchTurn()
        validMove++
        if(validMove===9) return {status:'tie'}
        return {status:'ok'}
    }

    return {getCurrentPlayer,getBoard,switchTurn,checkWinning,playRound}
}

function ScreenController(playerOne, playerTwo){
    const body = document.querySelector('body');
    const boardDiv=document.querySelector('.board')
    const turnDiv=document.querySelector('.turn')
    const restartButton = document.querySelector('.restart-button');

    let game

    function startGame(){
        game = GameController(playerOne, playerTwo);
        updateScreen()
    }

    function updateScreen(message=''){
        board=game.getBoard()
        boardDiv.textContent=''
        const currentPlayer=game.getCurrentPlayer()
        turnDiv.textContent=message||`${currentPlayer.name}'s turn`
        body.style.backgroundColor=game.getCurrentPlayer().backgroundColor

        board.forEach((row,rowIndex)=>{
            row.forEach((cell,colIndex)=>{
                const button=document.createElement('button')
                button.classList.add('cell')
                button.dataset.col=colIndex
                button.dataset.row=rowIndex
                if(cell.getValue()===0){
                    button.textContent=''
                }else{
                    button.textContent=cell.getValue()

                    if(cell.getValue()==='X'){
                        button.style.color='#F28B82'
                    }else{
                        button.style.color='#AECBFA'
                    }
                    
                }          
                boardDiv.appendChild(button)
            })
        })
    }

    function clickHandle(e){
        let row=parseInt(e.target.dataset.row)
        let col=parseInt(e.target.dataset.col)
        if (row === undefined || col === undefined || isNaN(row) || isNaN(col)) return;

        let result=game.playRound(row,col)

        if(result.status==='over'){
            updateScreen('Game is over, restart to play again!!')
        }else if(result.status==='invalid'){
            updateScreen('A token is already present!! place elsewhere')
        }else if(result.status==='won'){
            updateScreen(`${result.winner} wins the game!!`)
        }else if(result.status==='tie'){
            updateScreen(`It's a tie, restart to play again`)
        }else{
            updateScreen()
        }
    }

    boardDiv.addEventListener('click', clickHandle);

    restartButton.addEventListener('click', () => {
        startGame();
    });

    startGame();
}

document.querySelector('.player-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const p1 = document.getElementById('player1').value.trim() || 'Player One';
    const p2 = document.getElementById('player2').value.trim() || 'Player Two';

    document.querySelector('.name-input').style.display = 'none';
    document.querySelector('.game').style.display = 'flex';
    ScreenController(p1, p2);
});


