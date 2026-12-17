import java.io.*;

public class Optimal {
    static final String[] ONES = {"", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX"};
    static final String[] TENS = {"", "X", "XX", "XXX", "XL", "L", "LX", "LXX", "LXXX", "XC"};
    static final String[] HUNDREDS = {"", "C", "CC", "CCC", "CD", "D", "DC", "DCC", "DCCC", "CM"};
    static final String[] THOUSANDS = {"", "M", "MM", "MMM"};

    static String solve(int n) {
        return THOUSANDS[n / 1000] + HUNDREDS[n / 100 % 10] + TENS[n / 10 % 10] + ONES[n % 10];
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) out.append(solve(Integer.parseInt(line.split(";", -1)[0].trim()))).append('\n');
        System.out.print(out);
    }
}
