package response

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

func OK(c *gin.Context, data any) {
	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"code":    "OK",
		"data":    data,
	})
}

func OKWithMessage(c *gin.Context, code, message string, data any) {
	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"code":    code,
		"message": message,
		"data":    data,
	})
}

func Created(c *gin.Context, code, message string, data any) {
	c.JSON(http.StatusCreated, gin.H{
		"success": true,
		"code":    code,
		"message": message,
		"data":    data,
	})
}

func Error(c *gin.Context, status int, code, message string, extra ...gin.H) {
	body := gin.H{
		"success": false,
		"code":    code,
		"message": message,
	}
	if len(extra) > 0 {
		for k, v := range extra[0] {
			body[k] = v
		}
	}
	c.JSON(status, body)
}
