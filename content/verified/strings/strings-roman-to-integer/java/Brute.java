import java.io.*;

public class Brute {
    static final int[] VALUES = {1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1};
    static final String[] SYMBOLS = {"M", "CM", "D", "CD", "C", "XC", "L", "XL", "X", "IX", "V", "IV", "I"};

    static String toRoman(int n) {
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < VALUES.length; i++)
            while (n >= VALUES[i]) { out.append(SYMBOLS[i]); n -= VALUES[i]; }
        return out.toString();
    }

    static int solve(String s) {
        for (int n = 1; n <= 3999; n++)
            if (toRoman(n).equals(s)) return n;
        return -1;
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) out.append(solve(line.split(";", -1)[0])).append('\n');
        System.out.print(out);
    }
}
